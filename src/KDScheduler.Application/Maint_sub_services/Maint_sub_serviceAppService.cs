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
using KDScheduler.Maint_sub_services.Dtos;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Maint_sub_services
{
    [AbpAuthorize(AppPermissions.Pages_Maint_sub_service)]
    public class Maint_sub_serviceAppService
        : KDSchedulerAppServiceBase,
            IMaint_sub_serviceAppService
    {
        private readonly IRepository<Maint_sub_service> _maint_sub_serviceRepository;

        public Maint_sub_serviceAppService(
            IRepository<Maint_sub_service> maint_sub_serviceRepository
        )
        {
            _maint_sub_serviceRepository = maint_sub_serviceRepository;
        }

        public virtual async Task<PagedResultDto<GetMaint_sub_serviceForViewDto>> GetAll(
            GetAllMaint_sub_serviceInput input
        )
        {
            var filteredMaint_sub_service = _maint_sub_serviceRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e =>
                        false
                        || e.sub_service_Name.Contains(input.Filter)
                        || e.Service_Name.Contains(input.Filter)
                )
                .WhereIf(input.MinIDFilter != null, e => e.Id >= input.MinIDFilter)
                .WhereIf(input.MaxIDFilter != null, e => e.Id <= input.MaxIDFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.sub_service_NameFilter),
                    e => e.sub_service_Name.Contains(input.sub_service_NameFilter)
                )
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Service_NameFilter),
                    e => e.Service_Name.Contains(input.Service_NameFilter)
                )
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                );

            var pagedAndFilteredMaint_sub_service = filteredMaint_sub_service
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var maint_sub_service =
                from o in pagedAndFilteredMaint_sub_service
                select new
                {
                    o.Id,
                    o.sub_service_Name,
                    o.Service_Name,
                    o.deleted,
                };

            var totalCount = await filteredMaint_sub_service.CountAsync();

            var dbList = await maint_sub_service.ToListAsync();
            var results = new List<GetMaint_sub_serviceForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetMaint_sub_serviceForViewDto()
                {
                    Maint_sub_service = new Maint_sub_serviceDto
                    {
                        ID = o.Id,
                        sub_service_Name = o.sub_service_Name,
                        Service_Name = o.Service_Name,
                        deleted = o.deleted,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetMaint_sub_serviceForViewDto>(totalCount, results);
        }

        public virtual async Task<GetMaint_sub_serviceForViewDto> GetMaint_sub_serviceForView(
            int id
        )
        {
            var maint_sub_service = await _maint_sub_serviceRepository.GetAsync(id);

            var output = new GetMaint_sub_serviceForViewDto
            {
                Maint_sub_service = ObjectMapper.Map<Maint_sub_serviceDto>(maint_sub_service),
            };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Maint_sub_service_Edit)]
        public virtual async Task<GetMaint_sub_serviceForEditOutput> GetMaint_sub_serviceForEdit(
            EntityDto input
        )
        {
            var maint_sub_service = await _maint_sub_serviceRepository.FirstOrDefaultAsync(
                input.Id
            );

            var output = new GetMaint_sub_serviceForEditOutput
            {
                Maint_sub_service = ObjectMapper.Map<CreateOrEditMaint_sub_serviceDto>(
                    maint_sub_service
                ),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditMaint_sub_serviceDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Maint_sub_service_Create)]
        protected virtual async Task Create(CreateOrEditMaint_sub_serviceDto input)
        {
            var maint_sub_service = ObjectMapper.Map<Maint_sub_service>(input);

            if (AbpSession.TenantId != null)
            {
                maint_sub_service.TenantId = (int)AbpSession.TenantId;
            }

            await _maint_sub_serviceRepository.InsertAsync(maint_sub_service);
        }

        [AbpAuthorize(AppPermissions.Pages_Maint_sub_service_Edit)]
        protected virtual async Task Update(CreateOrEditMaint_sub_serviceDto input)
        {
            var maint_sub_service = await _maint_sub_serviceRepository.FirstOrDefaultAsync(
                (int)input.Id
            );
            ObjectMapper.Map(input, maint_sub_service);
        }

        [AbpAuthorize(AppPermissions.Pages_Maint_sub_service_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _maint_sub_serviceRepository.DeleteAsync(input.Id);
        }
    }
}
