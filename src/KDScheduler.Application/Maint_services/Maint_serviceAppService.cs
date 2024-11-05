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
using KDScheduler.Maint_services.Dtos;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Maint_services
{
    [AbpAuthorize(AppPermissions.Pages_Maint_service)]
    public class Maint_serviceAppService : KDSchedulerAppServiceBase, IMaint_serviceAppService
    {
        private readonly IRepository<Maint_service> _maint_serviceRepository;

        public Maint_serviceAppService(IRepository<Maint_service> maint_serviceRepository)
        {
            _maint_serviceRepository = maint_serviceRepository;
        }

        public virtual async Task<PagedResultDto<GetMaint_serviceForViewDto>> GetAll(
            GetAllMaint_serviceInput input
        )
        {
            var filteredMaint_service = _maint_serviceRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e => false || e.service_name.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.service_nameFilter),
                    e => e.service_name.Contains(input.service_nameFilter)
                )
                .WhereIf(
                    input.MinpriorityFilter != null,
                    e => e.priority >= input.MinpriorityFilter
                )
                .WhereIf(
                    input.MaxpriorityFilter != null,
                    e => e.priority <= input.MaxpriorityFilter
                )
                .WhereIf(
                    input.includeFilter.HasValue && input.includeFilter > -1,
                    e =>
                        (input.includeFilter == 1 && e.include)
                        || (input.includeFilter == 0 && !e.include)
                )
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                )
                .WhereIf(
                    input.permetreFilter.HasValue && input.permetreFilter > -1,
                    e =>
                        (input.permetreFilter == 1 && e.permetre)
                        || (input.permetreFilter == 0 && !e.permetre)
                )
                .WhereIf(
                    input.Minunit_costFilter != null,
                    e => e.unit_cost >= input.Minunit_costFilter
                )
                .WhereIf(
                    input.Maxunit_costFilter != null,
                    e => e.unit_cost <= input.Maxunit_costFilter
                )
                .WhereIf(
                    input.Minunit_sellFilter != null,
                    e => e.unit_sell >= input.Minunit_sellFilter
                )
                .WhereIf(
                    input.Maxunit_sellFilter != null,
                    e => e.unit_sell <= input.Maxunit_sellFilter
                )
                .WhereIf(
                    input.exclude_noFilter.HasValue && input.exclude_noFilter > -1,
                    e =>
                        (input.exclude_noFilter == 1 && e.exclude_no)
                        || (input.exclude_noFilter == 0 && !e.exclude_no)
                );

            var pagedAndFilteredMaint_service = filteredMaint_service
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var maint_service =
                from o in pagedAndFilteredMaint_service
                select new
                {
                    o.Id,
                    o.service_name,
                    o.priority,
                    o.include,
                    o.deleted,
                    o.permetre,
                    o.unit_cost,
                    o.unit_sell,
                    o.exclude_no,
                };

            var totalCount = await filteredMaint_service.CountAsync();

            var dbList = await maint_service.ToListAsync();
            var results = new List<GetMaint_serviceForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetMaint_serviceForViewDto()
                {
                    Maint_service = new Maint_serviceDto
                    {
                        id = o.Id,
                        service_name = o.service_name,
                        priority = o.priority,
                        include = o.include,
                        deleted = o.deleted,
                        permetre = o.permetre,
                        unit_cost = o.unit_cost,
                        unit_sell = o.unit_sell,
                        exclude_no = o.exclude_no,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetMaint_serviceForViewDto>(totalCount, results);
        }

        public virtual async Task<GetMaint_serviceForViewDto> GetMaint_serviceForView(int id)
        {
            var maint_service = await _maint_serviceRepository.GetAsync(id);

            var output = new GetMaint_serviceForViewDto
            {
                Maint_service = ObjectMapper.Map<Maint_serviceDto>(maint_service),
            };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Maint_service_Edit)]
        public virtual async Task<GetMaint_serviceForEditOutput> GetMaint_serviceForEdit(
            EntityDto input
        )
        {
            var maint_service = await _maint_serviceRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetMaint_serviceForEditOutput
            {
                Maint_service = ObjectMapper.Map<CreateOrEditMaint_serviceDto>(maint_service),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditMaint_serviceDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Maint_service_Create)]
        protected virtual async Task Create(CreateOrEditMaint_serviceDto input)
        {
            var maint_service = ObjectMapper.Map<Maint_service>(input);

            if (AbpSession.TenantId != null)
            {
                maint_service.TenantId = (int)AbpSession.TenantId;
            }

            await _maint_serviceRepository.InsertAsync(maint_service);
        }

        [AbpAuthorize(AppPermissions.Pages_Maint_service_Edit)]
        protected virtual async Task Update(CreateOrEditMaint_serviceDto input)
        {
            var maint_service = await _maint_serviceRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, maint_service);
        }

        [AbpAuthorize(AppPermissions.Pages_Maint_service_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _maint_serviceRepository.DeleteAsync(input.Id);
        }
    }
}
