using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using Abp.UI;
using KDScheduler.Authorization;
using KDScheduler.Dto;
using KDScheduler.Exporting;
using KDScheduler.Staff_bankholidays.Dtos;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Staff_bankholidays
{
    [AbpAuthorize(AppPermissions.Pages_Staff_bankholiday)]
    public class Staff_bankholidayAppService
        : KDSchedulerAppServiceBase,
            IStaff_bankholidayAppService
    {
        private readonly IRepository<Staff_bankholiday> _staff_bankholidayRepository;

        public Staff_bankholidayAppService(
            IRepository<Staff_bankholiday> staff_bankholidayRepository
        )
        {
            _staff_bankholidayRepository = staff_bankholidayRepository;
        }

        public virtual async Task<PagedResultDto<GetStaff_bankholidayForViewDto>> GetAll(
            GetAllStaff_bankholidayInput input
        )
        {
            var filteredStaff_bankholiday = _staff_bankholidayRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e => false || e.description.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(
                    input.MinfromdateFilter != null,
                    e => e.fromdate >= input.MinfromdateFilter
                )
                .WhereIf(
                    input.MaxfromdateFilter != null,
                    e => e.fromdate <= input.MaxfromdateFilter
                )
                .WhereIf(input.MintodateFilter != null, e => e.todate >= input.MintodateFilter)
                .WhereIf(input.MaxtodateFilter != null, e => e.todate <= input.MaxtodateFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.descriptionFilter),
                    e => e.description.Contains(input.descriptionFilter)
                )
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                );
            
            var pagedAndFilteredStaff_bankholiday = filteredStaff_bankholiday
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var staff_bankholiday =
                from o in pagedAndFilteredStaff_bankholiday
                select new
                {
                    o.Id,
                    o.fromdate,
                    o.todate,
                    o.description,
                    o.deleted,
                };

            var totalCount = await filteredStaff_bankholiday.CountAsync();

            var dbList = await staff_bankholiday.ToListAsync();
            var results = new List<GetStaff_bankholidayForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetStaff_bankholidayForViewDto()
                {
                    Staff_bankholiday = new Staff_bankholidayDto
                    {
                        Id = o.Id,
                        fromdate = o.fromdate,
                        todate = o.todate,
                        description = o.description,
                        deleted = o.deleted,                     
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetStaff_bankholidayForViewDto>(totalCount, results);
        }

        public virtual async Task<GetStaff_bankholidayForViewDto> GetStaff_bankholidayForView(
            int id
        )
        {
            var staff_bankholiday = await _staff_bankholidayRepository.GetAsync(id);

            var output = new GetStaff_bankholidayForViewDto
            {
                Staff_bankholiday = ObjectMapper.Map<Staff_bankholidayDto>(staff_bankholiday),
            };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Staff_bankholiday_Edit)]
        public virtual async Task<GetStaff_bankholidayForEditOutput> GetStaff_bankholidayForEdit(
            EntityDto input
        )
        {
            var staff_bankholiday = await _staff_bankholidayRepository.FirstOrDefaultAsync(
                input.Id
            );

            var output = new GetStaff_bankholidayForEditOutput
            {
                Staff_bankholiday = ObjectMapper.Map<CreateOrEditStaff_bankholidayDto>(
                    staff_bankholiday
                ),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditStaff_bankholidayDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Staff_bankholiday_Create)]
        protected virtual async Task Create(CreateOrEditStaff_bankholidayDto input)
        {
            var staff_bankholiday = ObjectMapper.Map<Staff_bankholiday>(input);

            if (AbpSession.TenantId != null)
            {
                staff_bankholiday.TenantId = (int)AbpSession.TenantId;
            }                         
          
            await _staff_bankholidayRepository.InsertAsync(staff_bankholiday);
        }

        [AbpAuthorize(AppPermissions.Pages_Staff_bankholiday_Edit)]
        protected virtual async Task Update(CreateOrEditStaff_bankholidayDto input)
        {
            var staff_bankholiday = await _staff_bankholidayRepository.FirstOrDefaultAsync(
                (int)input.Id
            );
            ObjectMapper.Map(input, staff_bankholiday);
            await _staff_bankholidayRepository.UpdateAsync(staff_bankholiday);         
        }

        [AbpAuthorize(AppPermissions.Pages_Staff_bankholiday_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            var staff_bankholiday = await _staff_bankholidayRepository.FirstOrDefaultAsync((int)input.Id);
            if (staff_bankholiday != null)
            {
                staff_bankholiday.deleted = true;
                await _staff_bankholidayRepository.UpdateAsync(staff_bankholiday);
            }            
        }
    }
}
