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
using KDScheduler.Houses.Dtos;
using KDScheduler.Houses.Exporting;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Houses
{
    [AbpAuthorize(AppPermissions.Pages_House)]
    public class HouseAppService : KDSchedulerAppServiceBase, IHouseAppService
    {
        private readonly IRepository<House> _houseRepository;
        private readonly IHouseExcelExporter _houseExcelExporter;

        public HouseAppService(
            IRepository<House> houseRepository,
            IHouseExcelExporter houseExcelExporter
        )
        {
            _houseRepository = houseRepository;
            _houseExcelExporter = houseExcelExporter;
        }

        public virtual async Task<PagedResultDto<GetHouseForViewDto>> GetAll(GetAllHouseInput input)
        {
            var filteredHouse = _houseRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e => false || e.house_name.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.house_nameFilter),
                    e => e.house_name.Contains(input.house_nameFilter)
                )
                .WhereIf(
                    input.MincustomeridFilter != null,
                    e => e.customerid >= input.MincustomeridFilter
                )
                .WhereIf(
                    input.MaxcustomeridFilter != null,
                    e => e.customerid <= input.MaxcustomeridFilter
                )
                .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
                .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                );

            var pagedAndFilteredHouse = filteredHouse
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var house =
                from o in pagedAndFilteredHouse
                select new
                {
                    o.Id,
                    o.house_name,
                    o.customerid,
                    o.siteid,
                    o.deleted,
                };

            var totalCount = await filteredHouse.CountAsync();

            var dbList = await house.ToListAsync();
            var results = new List<GetHouseForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetHouseForViewDto()
                {
                    House = new HouseDto
                    {
                       // id = o.Id,
                        house_name = o.house_name,
                        customerid = o.customerid,
                        siteid = o.siteid,
                        deleted = o.deleted,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetHouseForViewDto>(totalCount, results);
        }
        public virtual async Task<PagedResultDto<GetHouseForViewDto>> GetAllBySite(GetAllHouseInput input)
        {
            var filteredHouse = _houseRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e => false || e.house_name.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.house_nameFilter),
                    e => e.house_name.Contains(input.house_nameFilter)
                )
                .WhereIf(
                    input.MincustomeridFilter != null,
                    e => e.customerid >= input.MincustomeridFilter
                )
                .WhereIf(
                    input.MaxcustomeridFilter != null,
                    e => e.customerid <= input.MaxcustomeridFilter
                )
                .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
                .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                );

            var pagedAndFilteredHouse = filteredHouse
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var house =
                from o in pagedAndFilteredHouse
                select new
                {
                    o.Id,
                    o.house_name,
                    o.customerid,
                    o.siteid,
                    o.deleted,
                };

            var totalCount = await filteredHouse.CountAsync();

            var dbList = await house.ToListAsync();
            var results = new List<GetHouseForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetHouseForViewDto()
                {
                    House = new HouseDto
                    {
                        // id = o.Id,
                        house_name = o.house_name,
                        customerid = o.customerid,
                        siteid = o.siteid,
                        deleted = o.deleted,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetHouseForViewDto>(totalCount, results);
        }

        public virtual async Task<GetHouseForViewDto> GetHouseForView(int id)
        {
            var house = await _houseRepository.GetAsync(id);

            var output = new GetHouseForViewDto { House = ObjectMapper.Map<HouseDto>(house) };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_House_Edit)]
        public virtual async Task<GetHouseForEditOutput> GetHouseForEdit(EntityDto input)
        {
            var house = await _houseRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetHouseForEditOutput
            {
                House = ObjectMapper.Map<CreateOrEditHouseDto>(house),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditHouseDto input)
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

        [AbpAuthorize(AppPermissions.Pages_House_Create)]
        protected virtual async Task Create(CreateOrEditHouseDto input)
        {
            var house = ObjectMapper.Map<House>(input);

            if (AbpSession.TenantId != null)
            {
                house.TenantId = (int)AbpSession.TenantId;
            }

            await _houseRepository.InsertAsync(house);
        }

        [AbpAuthorize(AppPermissions.Pages_House_Edit)]
        protected virtual async Task Update(CreateOrEditHouseDto input)
        {
            var house = await _houseRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, house);
        }

        [AbpAuthorize(AppPermissions.Pages_House_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _houseRepository.DeleteAsync(input.Id);
        }

        public virtual async Task<FileDto> GetHouseToExcel(GetAllHouseForExcelInput input)
        {
            var filteredHouse = (await _houseRepository.GetAllReadonlyAsync())
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e => false || e.house_name.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.house_nameFilter),
                    e => e.house_name.Contains(input.house_nameFilter)
                )
                .WhereIf(
                    input.MincustomeridFilter != null,
                    e => e.customerid >= input.MincustomeridFilter
                )
                .WhereIf(
                    input.MaxcustomeridFilter != null,
                    e => e.customerid <= input.MaxcustomeridFilter
                )
                .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
                .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                );

            var query = (
                from o in filteredHouse
                select new GetHouseForViewDto()
                {
                    House = new HouseDto
                    {
                       // id = o.Id,
                        house_name = o.house_name,
                        customerid = o.customerid,
                        siteid = o.siteid,
                        deleted = o.deleted,
                        Id = o.Id,
                    },
                }
            );

            var houseListDtos = await query.ToListAsync();

            return _houseExcelExporter.ExportToFile(houseListDtos, input.SelectedColumns);
        }

        public async Task<List<string>> GetHouseExcelColumnsToExcel()
        {
            return await Task.FromResult(EntityExportHelper.GetEntityColumnNames<HouseDto>());
        }
    }
}
