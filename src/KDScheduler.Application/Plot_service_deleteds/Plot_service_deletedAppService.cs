using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using KDScheduler.Authorization;
using KDScheduler.Plot_service_deleteds.Dtos;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Plot_service_deleteds;

[AbpAuthorize(AppPermissions.Pages_Plot_service_deleted)]
public class Plot_service_deletedAppService
    : KDSchedulerAppServiceBase,
        IPlot_service_deletedAppService
{
    private readonly IRepository<Plot_service_deleted> _plot_service_deletedRepository;

    public Plot_service_deletedAppService(
        IRepository<Plot_service_deleted> plot_service_deletedRepository
    )
    {
        _plot_service_deletedRepository = plot_service_deletedRepository;
    }

    public virtual async Task<PagedResultDto<GetPlot_service_deletedForViewDto>> GetAll(
        GetAllPlot_service_deletedInput input
    )
    {
        var filteredPlot_service_deleted = _plot_service_deletedRepository
            .GetAll()
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    false
                    || e.ServiceName.Contains(input.Filter)
                    || e.assigned.Contains(input.Filter)
                    || e.Inisitals.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(input.MinserviceIDFilter != null, e => e.ServiceID >= input.MinserviceIDFilter)
            .WhereIf(input.MaxserviceIDFilter != null, e => e.ServiceID <= input.MaxserviceIDFilter)
            .WhereIf(input.MinpriceFilter != null, e => e.Price >= input.MinpriceFilter)
            .WhereIf(input.MaxpriceFilter != null, e => e.Price <= input.MaxpriceFilter)
            .WhereIf(input.MinhouseIDFilter != null, e => e.HouseId >= input.MinhouseIDFilter)
            .WhereIf(input.MaxhouseIDFilter != null, e => e.HouseId <= input.MaxhouseIDFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.service_nameFilter),
                e => e.ServiceName.Contains(input.service_nameFilter)
            )
            .WhereIf(input.MinpriorityFilter != null, e => e.priority >= input.MinpriorityFilter)
            .WhereIf(input.MaxpriorityFilter != null, e => e.priority <= input.MaxpriorityFilter)
            .WhereIf(input.MinplotidFilter != null, e => e.plotid >= input.MinplotidFilter)
            .WhereIf(input.MaxplotidFilter != null, e => e.plotid <= input.MaxplotidFilter)
            .WhereIf(input.MinjobidFilter != null, e => e.jobid >= input.MinjobidFilter)
            .WhereIf(input.MaxjobidFilter != null, e => e.jobid <= input.MaxjobidFilter)
            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
            .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
            .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            )
            .WhereIf(
                input.MinassignedidFilter != null,
                e => e.assignedid >= input.MinassignedidFilter
            )
            .WhereIf(
                input.MaxassignedidFilter != null,
                e => e.assignedid <= input.MaxassignedidFilter
            )
            .WhereIf(input.MinscheduledFilter != null, e => e.Scheduled >= input.MinscheduledFilter)
            .WhereIf(input.MaxscheduledFilter != null, e => e.Scheduled <= input.MaxscheduledFilter)
            .WhereIf(input.MincompletedFilter != null, e => e.Completed >= input.MincompletedFilter)
            .WhereIf(input.MaxcompletedFilter != null, e => e.Completed <= input.MaxcompletedFilter)
            .WhereIf(input.MinsellFilter != null, e => e.Sell >= input.MinsellFilter)
            .WhereIf(input.MaxsellFilter != null, e => e.Sell <= input.MaxsellFilter)
            .WhereIf(input.MintimeFilter != null, e => e.Time >= input.MintimeFilter)
            .WhereIf(input.MaxtimeFilter != null, e => e.Time <= input.MaxtimeFilter)
            .WhereIf(
                input.Mincalloffid_removeFilter != null,
                e => e.calloffid_remove >= input.Mincalloffid_removeFilter
            )
            .WhereIf(
                input.Maxcalloffid_removeFilter != null,
                e => e.calloffid_remove <= input.Maxcalloffid_removeFilter
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.assignedFilter),
                e => e.assigned.Contains(input.assignedFilter)
            )
            .WhereIf(input.MincallrefFilter != null, e => e.callref >= input.MincallrefFilter)
            .WhereIf(input.MaxcallrefFilter != null, e => e.callref <= input.MaxcallrefFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.inisitalsFilter),
                e => e.Inisitals.Contains(input.inisitalsFilter)
            )
            .WhereIf(
                input.permetreFilter.HasValue && input.permetreFilter > -1,
                e =>
                    (input.permetreFilter == 1 && e.Permetre)
                    || (input.permetreFilter == 0 && !e.Permetre)
            )
            .WhereIf(input.MinqtyFilter != null, e => e.Qty >= input.MinqtyFilter)
            .WhereIf(input.MaxqtyFilter != null, e => e.Qty <= input.MaxqtyFilter)
            .WhereIf(input.Minunit_costFilter != null, e => e.UnitCost >= input.Minunit_costFilter)
            .WhereIf(input.Maxunit_costFilter != null, e => e.UnitCost <= input.Maxunit_costFilter)
            .WhereIf(
                input.Minqty_completeFilter != null,
                e => e.QtyComplete >= input.Minqty_completeFilter
            )
            .WhereIf(
                input.Maxqty_completeFilter != null,
                e => e.QtyComplete <= input.Maxqty_completeFilter
            )
            .WhereIf(
                input.duplicatedFilter.HasValue && input.duplicatedFilter > -1,
                e =>
                    (input.duplicatedFilter == 1 && e.Duplicated)
                    || (input.duplicatedFilter == 0 && !e.Duplicated)
            )
            .WhereIf(input.MinorigidFilter != null, e => e.OrigId >= input.MinorigidFilter)
            .WhereIf(input.MaxorigidFilter != null, e => e.OrigId <= input.MaxorigidFilter);

        var pagedAndFilteredPlot_service_deleted = filteredPlot_service_deleted
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var plot_service_deleted =
            from o in pagedAndFilteredPlot_service_deleted
            select new
            {
                o.Id,
                o.ServiceID,
                o.Price,
                o.HouseId,
                o.ServiceName,
                o.priority,
                o.plotid,
                o.jobid,
                o.status,
                o.siteid,
                o.deleted,
                o.assignedid,
                o.Scheduled,
                o.Completed,
                o.Sell,
                o.Time,
                o.calloffid_remove,
                o.assigned,
                o.callref,
                o.Inisitals,
                o.Permetre,
                o.Qty,
                o.UnitCost,
                o.QtyComplete,
                o.Duplicated,
                o.OrigId,
            };

        var totalCount = await filteredPlot_service_deleted.CountAsync();

        var dbList = await plot_service_deleted.ToListAsync();
        var results = new List<GetPlot_service_deletedForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetPlot_service_deletedForViewDto()
            {
                Plot_service_deleted = new Plot_service_deletedDto
                {
                    id = o.Id,
                    serviceID = o.ServiceID,
                    price = o.Price,
                    houseID = o.HouseId,
                    service_name = o.ServiceName,
                    priority = o.priority,
                    plotid = o.plotid,
                    jobid = o.jobid,
                    status = o.status,
                    siteid = o.siteid,
                    deleted = o.deleted,
                    assignedid = o.assignedid,
                    scheduled = o.Scheduled,
                    completed = o.Completed,
                    sell = o.Sell,
                    time = o.Time,
                    calloffid_remove = o.calloffid_remove,
                    assigned = o.assigned,
                    callref = o.callref,
                    inisitals = o.Inisitals,
                    permetre = o.Permetre,
                    qty = o.Qty,
                    unit_cost = o.UnitCost,
                    qty_complete = o.QtyComplete,
                    duplicated = o.Duplicated,
                    origid = o.OrigId,
                    Id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetPlot_service_deletedForViewDto>(totalCount, results);
    }

    public virtual async Task<GetPlot_service_deletedForViewDto> GetPlot_service_deletedForView(
        int id
    )
    {
        var plot_service_deleted = await _plot_service_deletedRepository.GetAsync(id);

        var output = new GetPlot_service_deletedForViewDto
        {
            Plot_service_deleted = ObjectMapper.Map<Plot_service_deletedDto>(plot_service_deleted),
        };

        return output;
    }

    [AbpAuthorize(AppPermissions.Pages_Plot_service_deleted_Edit)]
    public virtual async Task<GetPlot_service_deletedForEditOutput> GetPlot_service_deletedForEdit(
        EntityDto input
    )
    {
        var plot_service_deleted = await _plot_service_deletedRepository.FirstOrDefaultAsync(
            input.Id
        );

        var output = new GetPlot_service_deletedForEditOutput
        {
            Plot_service_deleted = ObjectMapper.Map<CreateOrEditPlot_service_deletedDto>(
                plot_service_deleted
            ),
        };

        return output;
    }

    public virtual async Task CreateOrEdit(CreateOrEditPlot_service_deletedDto input)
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

    [AbpAuthorize(AppPermissions.Pages_Plot_service_deleted_Create)]
    protected virtual async Task Create(CreateOrEditPlot_service_deletedDto input)
    {
        var plot_service_deleted = ObjectMapper.Map<Plot_service_deleted>(input);

        if (AbpSession.TenantId != null)
        {
            plot_service_deleted.TenantId = (int)AbpSession.TenantId;
        }

        await _plot_service_deletedRepository.InsertAsync(plot_service_deleted);
    }

    [AbpAuthorize(AppPermissions.Pages_Plot_service_deleted_Edit)]
    protected virtual async Task Update(CreateOrEditPlot_service_deletedDto input)
    {
        var plot_service_deleted = await _plot_service_deletedRepository.FirstOrDefaultAsync(
            (int)input.Id
        );
        ObjectMapper.Map(input, plot_service_deleted);
    }

    [AbpAuthorize(AppPermissions.Pages_Plot_service_deleted_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        await _plot_service_deletedRepository.DeleteAsync(input.Id);
    }
}
