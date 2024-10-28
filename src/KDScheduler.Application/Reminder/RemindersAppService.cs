using System;
using System.Linq;
using System.Linq.Dynamic.Core;
using Abp.Linq.Extensions;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using KDScheduler.Reminder.Dtos;
using KDScheduler.Dto;
using Abp.Application.Services.Dto;
using KDScheduler.Authorization;
using Abp.Extensions;
using Abp.Authorization;
using Microsoft.EntityFrameworkCore;
using Abp.UI;
using KDScheduler.Storage;
using KDScheduler.Exporting;

namespace KDScheduler.Reminder
{
    [AbpAuthorize(AppPermissions.Pages_Reminders)]
    public class RemindersAppService : KDSchedulerAppServiceBase, IRemindersAppService
    {
        private readonly IRepository<Reminders> _remindersRepository;

        public RemindersAppService(IRepository<Reminders> remindersRepository)
        {
            _remindersRepository = remindersRepository;

        }

        public virtual async Task<PagedResultDto<GetRemindersForViewDto>> GetAll(GetAllRemindersInput input)
        {

            var filteredReminders = _remindersRepository.GetAll()
                        .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false || e.description.Contains(input.Filter) || e.notes.Contains(input.Filter) || e.type.Contains(input.Filter))
                        .WhereIf(input.MinidFilter != null, e => e.id >= input.MinidFilter)
                        .WhereIf(input.MaxidFilter != null, e => e.id <= input.MaxidFilter)
                        .WhereIf(input.MinreferenceFilter != null, e => e.reference >= input.MinreferenceFilter)
                        .WhereIf(input.MaxreferenceFilter != null, e => e.reference <= input.MaxreferenceFilter)
                        .WhereIf(input.MindateFilter != null, e => e.date >= input.MindateFilter)
                        .WhereIf(input.MaxdateFilter != null, e => e.date <= input.MaxdateFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.descriptionFilter), e => e.description.Contains(input.descriptionFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.notesFilter), e => e.notes.Contains(input.notesFilter))
                        .WhereIf(input.deletedFilter.HasValue && input.deletedFilter > -1, e => (input.deletedFilter == 1 && e.deleted) || (input.deletedFilter == 0 && !e.deleted))
                        .WhereIf(input.ignoreFilter.HasValue && input.ignoreFilter > -1, e => (input.ignoreFilter == 1 && e.ignore) || (input.ignoreFilter == 0 && !e.ignore))
                        .WhereIf(input.removeFilter.HasValue && input.removeFilter > -1, e => (input.removeFilter == 1 && e.remove) || (input.removeFilter == 0 && !e.remove))
                        .WhereIf(input.repeatFilter.HasValue && input.repeatFilter > -1, e => (input.repeatFilter == 1 && e.repeat) || (input.repeatFilter == 0 && !e.repeat))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.typeFilter), e => e.type.Contains(input.typeFilter));

            var pagedAndFilteredReminders = filteredReminders
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var reminders = from o in pagedAndFilteredReminders
                            select new
                            {

                                o.id,
                                o.reference,
                                o.date,
                                o.description,
                                o.notes,
                                o.deleted,
                                o.ignore,
                                o.remove,
                                o.repeat,
                                o.type,
                                Id = o.Id
                            };

            var totalCount = await filteredReminders.CountAsync();

            var dbList = await reminders.ToListAsync();
            var results = new List<GetRemindersForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetRemindersForViewDto()
                {
                    Reminders = new RemindersDto
                    {

                        id = o.id,
                        reference = o.reference,
                        date = o.date,
                        description = o.description,
                        notes = o.notes,
                        deleted = o.deleted,
                        ignore = o.ignore,
                        remove = o.remove,
                        repeat = o.repeat,
                        type = o.type,
                        Id = o.Id,
                    }
                };

                results.Add(res);
            }

            return new PagedResultDto<GetRemindersForViewDto>(
                totalCount,
                results
            );

        }

        public virtual async Task<GetRemindersForViewDto> GetRemindersForView(int id)
        {
            var reminders = await _remindersRepository.GetAsync(id);

            var output = new GetRemindersForViewDto { Reminders = ObjectMapper.Map<RemindersDto>(reminders) };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Reminders_Edit)]
        public virtual async Task<GetRemindersForEditOutput> GetRemindersForEdit(EntityDto input)
        {
            var reminders = await _remindersRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetRemindersForEditOutput { Reminders = ObjectMapper.Map<CreateOrEditRemindersDto>(reminders) };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditRemindersDto input)
        {
            if (input.Id == null)
            {
                await Create(input);
            }
            else
            {
                await Update(input);
            }
        }

        [AbpAuthorize(AppPermissions.Pages_Reminders_Create)]
        protected virtual async Task Create(CreateOrEditRemindersDto input)
        {
            var reminders = ObjectMapper.Map<Reminders>(input);

            if (AbpSession.TenantId != null)
            {
                reminders.TenantId = (int)AbpSession.TenantId;
            }

            await _remindersRepository.InsertAsync(reminders);

        }

        [AbpAuthorize(AppPermissions.Pages_Reminders_Edit)]
        protected virtual async Task Update(CreateOrEditRemindersDto input)
        {
            var reminders = await _remindersRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, reminders);

        }

        [AbpAuthorize(AppPermissions.Pages_Reminders_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _remindersRepository.DeleteAsync(input.Id);
        }

    }
}