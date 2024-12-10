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
using KDScheduler.House_services.Dtos;
using KDScheduler.House_services.Exporting;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.House_services
{
    [AbpAuthorize(AppPermissions.Pages_House_service)]
    public class House_serviceAppService : KDSchedulerAppServiceBase, IHouse_serviceAppService
    {
        private readonly IRepository<House_service> _house_serviceRepository;
        private readonly IHouse_serviceExcelExporter _house_serviceExcelExporter;

        public House_serviceAppService(
            IRepository<House_service> house_serviceRepository,
            IHouse_serviceExcelExporter house_serviceExcelExporter
        )
        {
            _house_serviceRepository = house_serviceRepository;
            _house_serviceExcelExporter = house_serviceExcelExporter;
        }

        public virtual async Task<PagedResultDto<GetHouse_serviceForViewDto>> GetAll(
            GetAllHouse_serviceInput input
        )
        {
            var filteredHouse_service = _house_serviceRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e => false || e.service_name.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(
                    input.MinserviceIDFilter != null,
                    e => e.serviceID >= input.MinserviceIDFilter
                )
                .WhereIf(
                    input.MaxserviceIDFilter != null,
                    e => e.serviceID <= input.MaxserviceIDFilter
                )
                .WhereIf(input.MinpriceFilter != null, e => e.price >= input.MinpriceFilter)
                .WhereIf(input.MaxpriceFilter != null, e => e.price <= input.MaxpriceFilter)
                .WhereIf(input.MinhouseIDFilter != null, e => e.houseID >= input.MinhouseIDFilter)
                .WhereIf(input.MaxhouseIDFilter != null, e => e.houseID <= input.MaxhouseIDFilter)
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
                .WhereIf(input.MinsellFilter != null, e => e.sell >= input.MinsellFilter)
                .WhereIf(input.MaxsellFilter != null, e => e.sell <= input.MaxsellFilter)
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                )
                .WhereIf(input.MintimeFilter != null, e => e.time >= input.MintimeFilter)
                .WhereIf(input.MaxtimeFilter != null, e => e.time <= input.MaxtimeFilter)
                .WhereIf(
                    input.permetreFilter.HasValue && input.permetreFilter > -1,
                    e =>
                        (input.permetreFilter == 1 && e.permetre)
                        || (input.permetreFilter == 0 && !e.permetre)
                )
                .WhereIf(input.MinqtyFilter != null, e => e.qty >= input.MinqtyFilter)
                .WhereIf(input.MaxqtyFilter != null, e => e.qty <= input.MaxqtyFilter)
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
                );

            var pagedAndFilteredHouse_service = filteredHouse_service
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var house_service =
                from o in pagedAndFilteredHouse_service
                select new
                {
                    o.Id,
                    o.serviceID,
                    o.price,
                    o.houseID,
                    o.service_name,
                    o.priority,
                    o.sell,
                    o.deleted,
                    o.time,
                    o.permetre,
                    o.qty,
                    o.unit_cost,
                    o.unit_sell,
                };

            var totalCount = await filteredHouse_service.CountAsync();

            var dbList = await house_service.ToListAsync();
            var results = new List<GetHouse_serviceForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetHouse_serviceForViewDto()
                {
                    House_service = new House_serviceDto
                    {
                       // id = o.Id,
                        serviceID = o.serviceID,
                        price = o.price,
                        houseID = o.houseID,
                        service_name = o.service_name,
                        priority = o.priority,
                        sell = o.sell,
                        deleted = o.deleted,
                        time = o.time,
                        permetre = o.permetre,
                        qty = o.qty,
                        unit_cost = o.unit_cost,
                        unit_sell = o.unit_sell,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetHouse_serviceForViewDto>(totalCount, results);
        }

        public virtual async Task<GetHouse_serviceForViewDto> GetHouse_serviceForView(int id)
        {
            var house_service = await _house_serviceRepository.GetAsync(id);

            var output = new GetHouse_serviceForViewDto
            {
                House_service = ObjectMapper.Map<House_serviceDto>(house_service),
            };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_House_service_Edit)]
        public virtual async Task<GetHouse_serviceForEditOutput> GetHouse_serviceForEdit(
            EntityDto input
        )
        {
            var house_service = await _house_serviceRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetHouse_serviceForEditOutput
            {
                House_service = ObjectMapper.Map<CreateOrEditHouse_serviceDto>(house_service),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditHouse_serviceDto input)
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

        [AbpAuthorize(AppPermissions.Pages_House_service_Create)]
        protected virtual async Task Create(CreateOrEditHouse_serviceDto input)
        {
            var house_service = ObjectMapper.Map<House_service>(input);

            if (AbpSession.TenantId != null)
            {
                house_service.TenantId = (int)AbpSession.TenantId;
            }
           
            await _house_serviceRepository.InsertAsync(house_service);
        }

        [AbpAuthorize(AppPermissions.Pages_House_service_Edit)]
        protected virtual async Task Update(CreateOrEditHouse_serviceDto input)
        {
            var house_service = await _house_serviceRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, house_service);
        }

        [AbpAuthorize(AppPermissions.Pages_House_service_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _house_serviceRepository.DeleteAsync(input.Id);
        }

        public virtual async Task<FileDto> GetHouse_serviceToExcel(
            GetAllHouse_serviceForExcelInput input
        )
        {
            var filteredHouse_service = (await _house_serviceRepository.GetAllReadonlyAsync())
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e => false || e.service_name.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(
                    input.MinserviceIDFilter != null,
                    e => e.serviceID >= input.MinserviceIDFilter
                )
                .WhereIf(
                    input.MaxserviceIDFilter != null,
                    e => e.serviceID <= input.MaxserviceIDFilter
                )
                .WhereIf(input.MinpriceFilter != null, e => e.price >= input.MinpriceFilter)
                .WhereIf(input.MaxpriceFilter != null, e => e.price <= input.MaxpriceFilter)
                .WhereIf(input.MinhouseIDFilter != null, e => e.houseID >= input.MinhouseIDFilter)
                .WhereIf(input.MaxhouseIDFilter != null, e => e.houseID <= input.MaxhouseIDFilter)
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
                .WhereIf(input.MinsellFilter != null, e => e.sell >= input.MinsellFilter)
                .WhereIf(input.MaxsellFilter != null, e => e.sell <= input.MaxsellFilter)
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                )
                .WhereIf(input.MintimeFilter != null, e => e.time >= input.MintimeFilter)
                .WhereIf(input.MaxtimeFilter != null, e => e.time <= input.MaxtimeFilter)
                .WhereIf(
                    input.permetreFilter.HasValue && input.permetreFilter > -1,
                    e =>
                        (input.permetreFilter == 1 && e.permetre)
                        || (input.permetreFilter == 0 && !e.permetre)
                )
                .WhereIf(input.MinqtyFilter != null, e => e.qty >= input.MinqtyFilter)
                .WhereIf(input.MaxqtyFilter != null, e => e.qty <= input.MaxqtyFilter)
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
                );

            var query = (
                from o in filteredHouse_service
                select new GetHouse_serviceForViewDto()
                {
                    House_service = new House_serviceDto
                    {
                        //id = o.Id,
                        serviceID = o.serviceID,
                        price = o.price,
                        houseID = o.houseID,
                        service_name = o.service_name,
                        priority = o.priority,
                        sell = o.sell,
                        deleted = o.deleted,
                        time = o.time,
                        permetre = o.permetre,
                        qty = o.qty,
                        unit_cost = o.unit_cost,
                        unit_sell = o.unit_sell,
                        Id = o.Id,
                    },
                }
            );

            var house_serviceListDtos = await query.ToListAsync();

            return _house_serviceExcelExporter.ExportToFile(
                house_serviceListDtos,
                input.SelectedColumns
            );
        }

        public async Task<List<string>> GetHouse_serviceExcelColumnsToExcel()
        {
            return await Task.FromResult(
                EntityExportHelper.GetEntityColumnNames<House_serviceDto>()
            );
        }
    }
}
