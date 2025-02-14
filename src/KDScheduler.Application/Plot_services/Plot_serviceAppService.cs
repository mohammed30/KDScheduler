using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using KDScheduler.Authorization;
using KDScheduler.Plot_services.Dtos;
using KDScheduler.Sites;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Plot_services;

[AbpAuthorize(AppPermissions.Pages_Plot_service)]
public class Plot_serviceAppService : KDSchedulerAppServiceBase, IPlot_serviceAppService
{
    private readonly IRepository<Plot_service> _plot_serviceRepository;
    private readonly IRepository<Site> _siteRepository;

    public Plot_serviceAppService(IRepository<Plot_service> plot_serviceRepository, IRepository<Site> siteRepository)
    {
        _plot_serviceRepository = plot_serviceRepository;
        _siteRepository = siteRepository;

    }

    public virtual async Task<PagedResultDto<GetPlot_serviceForViewDto>> GetAll(
        GetAllPlot_serviceInput input
    )
    {
        var filteredPlot_service = _plot_serviceRepository
            .GetAll()
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    false
                    || e.service_name.Contains(input.Filter)
                    || e.assigned.Contains(input.Filter)
                    || e.inisitals.Contains(input.Filter)
            //|| e.last_update.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(input.MinserviceIDFilter != null, e => e.serviceID >= input.MinserviceIDFilter)
            .WhereIf(input.MaxserviceIDFilter != null, e => e.serviceID <= input.MaxserviceIDFilter)
            .WhereIf(input.MinpriceFilter != null, e => e.price >= input.MinpriceFilter)
            .WhereIf(input.MaxpriceFilter != null, e => e.price <= input.MaxpriceFilter)
            .WhereIf(input.MinhouseIDFilter != null, e => e.houseID >= input.MinhouseIDFilter)
            .WhereIf(input.MaxhouseIDFilter != null, e => e.houseID <= input.MaxhouseIDFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.service_nameFilter),
                e => e.service_name.Contains(input.service_nameFilter)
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
            .WhereIf(input.MinscheduledFilter != null, e => e.scheduled >= input.MinscheduledFilter)
            .WhereIf(input.MaxscheduledFilter != null, e => e.scheduled <= input.MaxscheduledFilter)
            .WhereIf(input.MincompletedFilter != null, e => e.completed >= input.MincompletedFilter)
            .WhereIf(input.MaxcompletedFilter != null, e => e.completed <= input.MaxcompletedFilter)
            .WhereIf(input.MinsellFilter != null, e => e.sell >= input.MinsellFilter)
            .WhereIf(input.MaxsellFilter != null, e => e.sell <= input.MaxsellFilter)
            .WhereIf(input.MintimeFilter != null, e => e.time >= input.MintimeFilter)
            .WhereIf(input.MaxtimeFilter != null, e => e.time <= input.MaxtimeFilter)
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
                e => e.inisitals.Contains(input.inisitalsFilter)
            )
            .WhereIf(
                input.permetreFilter.HasValue && input.permetreFilter > -1,
                e =>
                    (input.permetreFilter == 1 && e.permetre)
                    || (input.permetreFilter == 0 && !e.permetre)
            )
            .WhereIf(input.MinqtyFilter != null, e => e.qty >= input.MinqtyFilter)
            .WhereIf(input.MaxqtyFilter != null, e => e.qty <= input.MaxqtyFilter)
            .WhereIf(input.Minunit_costFilter != null, e => e.unit_cost >= input.Minunit_costFilter)
            .WhereIf(input.Maxunit_costFilter != null, e => e.unit_cost <= input.Maxunit_costFilter)
            .WhereIf(
                input.Minqty_completeFilter != null,
                e => e.qty_complete >= input.Minqty_completeFilter
            )
            .WhereIf(
                input.Maxqty_completeFilter != null,
                e => e.qty_complete <= input.Maxqty_completeFilter
            )
            .WhereIf(
                input.duplicatedFilter.HasValue && input.duplicatedFilter > -1,
                e =>
                    (input.duplicatedFilter == 1 && e.duplicated)
                    || (input.duplicatedFilter == 0 && !e.duplicated)
            );
            //.WhereIf(
            //    !string.IsNullOrWhiteSpace(input.last_updateFilter),
            //    e => e.last_update.Contains(input.last_updateFilter)
            //);

        var pagedAndFilteredPlot_service = filteredPlot_service
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var plot_service =
            from o in pagedAndFilteredPlot_service
            select new
            {
                o.Id,
                o.serviceID,
                o.price,
                o.houseID,
                o.service_name,
                o.priority,
                o.plotid,
                o.jobid,
                o.status,
                o.siteid,
                o.deleted,
                o.assignedid,
                o.scheduled,
                o.completed,
                o.sell,
                o.time,
                o.calloffid_remove,
                o.assigned,
                o.callref,
                o.inisitals,
                o.permetre,
                o.qty,
                o.unit_cost,
                o.qty_complete,
                o.duplicated,
                o.last_update,
            };

        var totalCount = await filteredPlot_service.CountAsync();

        var dbList = await plot_service.ToListAsync();
        var results = new List<GetPlot_serviceForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetPlot_serviceForViewDto()
            {
                Plot_service = new Plot_serviceDto
                {
                    id = o.Id,
                    serviceID = o.serviceID,
                    price = o.price,
                    houseID = o.houseID,
                    service_name = o.service_name,
                    priority = o.priority,
                    plotid = o.plotid,
                    jobid = o.jobid,
                    status = o.status,
                    siteid = o.siteid,
                    deleted = o.deleted,
                    assignedid = o.assignedid,
                    scheduled = o.scheduled,
                    completed = o.completed,
                    sell = o.sell,
                    time = o.time,
                    calloffid_remove = o.calloffid_remove,
                    assigned = o.assigned,
                    callref = o.callref,
                    inisitals = o.inisitals,
                    permetre = o.permetre,
                    qty = o.qty,
                    unit_cost = o.unit_cost,
                    qty_complete = o.qty_complete,
                    duplicated = o.duplicated,
                    //last_update = o.last_update,
                    Id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetPlot_serviceForViewDto>(totalCount, results);
    }

    public virtual async Task<GetPlot_serviceForViewDto> GetPlot_serviceForView(int id)
    {
        var plot_service = await _plot_serviceRepository.GetAsync(id);

        var output = new GetPlot_serviceForViewDto
        {
            Plot_service = ObjectMapper.Map<Plot_serviceDto>(plot_service),
        };

        return output;
    }

    [AbpAuthorize(AppPermissions.Pages_Plot_service_Edit)]
    public virtual async Task<GetPlot_serviceForEditOutput> GetPlot_serviceForEdit(EntityDto input)
    {
        var plot_service = await _plot_serviceRepository.FirstOrDefaultAsync(input.Id);

        var output = new GetPlot_serviceForEditOutput
        {
            Plot_service = ObjectMapper.Map<CreateOrEditPlot_serviceDto>(plot_service),
        };

        return output;
    }
    public virtual async Task<PagedResultDto<GetPlot_serviceForViewDto>> GetPlot_servicesForCustomer(
      int customerId
   )
    {
        var siteIds = await _siteRepository.GetAll()
    .Where(s => s.customerid == customerId ) 
    .Select(s => s.Id)                   
    .ToListAsync();
       
      var  filteredPlot_service = _plot_serviceRepository.GetAll()
     .Where(ps => siteIds.Contains(ps.siteid))
     .GroupBy(ps => ps.service_name)
     .Select(group => group
         .OrderByDescending(ps => ps.unit_cost)
         .FirstOrDefault()
     ).AsEnumerable();
        var pagedAndFilteredPlot_service = filteredPlot_service.OrderBy(ps => ps.priority);   
    

        var plot_service =
            from o in pagedAndFilteredPlot_service
            select new
            {
                o.Id,
                o.serviceID,
                o.price,
                o.houseID,
                o.service_name,
                o.priority,
                o.plotid,
                o.jobid,
                o.status,
                o.siteid,
                o.deleted,
                o.assignedid,
                o.scheduled,
                o.completed,
                o.sell,
                o.time,
                o.calloffid_remove,
                o.assigned,
                o.callref,
                o.inisitals,
                o.permetre,
                o.qty,
                o.unit_cost,
                o.qty_complete,
                o.duplicated,
                o.last_update,
            };

        var totalCount =  filteredPlot_service.Count();
        
            var dbList =  plot_service.ToList();
            var results = new List<GetPlot_serviceForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetPlot_serviceForViewDto()
                {
                    Plot_service = new Plot_serviceDto
                    {
                        id = o.Id,
                        serviceID = o.serviceID,
                        price = o.price,
                        houseID = o.houseID,
                        service_name = o.service_name,
                        priority = o.priority,
                        plotid = o.plotid,
                        jobid = o.jobid,
                        status = o.status,
                        siteid = o.siteid,
                        deleted = o.deleted,
                        assignedid = o.assignedid,
                        scheduled = o.scheduled,
                        completed = o.completed,
                        sell = o.sell,
                        time = o.time,
                        calloffid_remove = o.calloffid_remove,
                        assigned = o.assigned,
                        callref = o.callref,
                        inisitals = o.inisitals,
                        permetre = o.permetre,
                        qty = o.qty,
                        unit_cost = o.unit_cost,
                        qty_complete = o.qty_complete,
                        duplicated = o.duplicated,
                        //last_update = o.last_update,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }
            return new PagedResultDto<GetPlot_serviceForViewDto>(totalCount, results);
                 }
    public virtual async Task<PagedResultDto<GetPlot_serviceForViewDto>> GetPlot_servicesForSite(
  int siteId
)
    {
        var siteIds = await _siteRepository.GetAll()
    .Where(s => s.Id == siteId)
    .Select(s => s.Id)
    .ToListAsync();

        var filteredPlot_service = _plot_serviceRepository.GetAll()
       .Where(ps => siteIds.Contains(ps.siteid))
       .GroupBy(ps => ps.service_name)
       .Select(group => group
           .OrderByDescending(ps => ps.unit_cost)
           .FirstOrDefault()
       ).AsEnumerable();
        var pagedAndFilteredPlot_service = filteredPlot_service.OrderBy(ps => ps.priority);


        var plot_service =
            from o in pagedAndFilteredPlot_service
            select new
            {
                o.Id,
                o.serviceID,
                o.price,
                o.houseID,
                o.service_name,
                o.priority,
                o.plotid,
                o.jobid,
                o.status,
                o.siteid,
                o.deleted,
                o.assignedid,
                o.scheduled,
                o.completed,
                o.sell,
                o.time,
                o.calloffid_remove,
                o.assigned,
                o.callref,
                o.inisitals,
                o.permetre,
                o.qty,
                o.unit_cost,
                o.qty_complete,
                o.duplicated,
                o.last_update,
            };

        var totalCount = filteredPlot_service.Count();

        var dbList = plot_service.ToList();
        var results = new List<GetPlot_serviceForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetPlot_serviceForViewDto()
            {
                Plot_service = new Plot_serviceDto
                {
                    id = o.Id,
                    serviceID = o.serviceID,
                    price = o.price,
                    houseID = o.houseID,
                    service_name = o.service_name,
                    priority = o.priority,
                    plotid = o.plotid,
                    jobid = o.jobid,
                    status = o.status,
                    siteid = o.siteid,
                    deleted = o.deleted,
                    assignedid = o.assignedid,
                    scheduled = o.scheduled,
                    completed = o.completed,
                    sell = o.sell,
                    time = o.time,
                    calloffid_remove = o.calloffid_remove,
                    assigned = o.assigned,
                    callref = o.callref,
                    inisitals = o.inisitals,
                    permetre = o.permetre,
                    qty = o.qty,
                    unit_cost = o.unit_cost,
                    qty_complete = o.qty_complete,
                    duplicated = o.duplicated,
                    //last_update = o.last_update,
                    Id = o.Id,
                },
            };

            results.Add(res);
        }
        return new PagedResultDto<GetPlot_serviceForViewDto>(totalCount, results);
    }
    public virtual async Task CreateOrEdit(CreateOrEditPlot_serviceDto input)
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

    [AbpAuthorize(AppPermissions.Pages_Plot_service_Create)]
    protected virtual async Task Create(CreateOrEditPlot_serviceDto input)
    {
        var plot_service = ObjectMapper.Map<Plot_service>(input);

        if (AbpSession.TenantId != null)
        {
            plot_service.TenantId = (int)AbpSession.TenantId;
        }

        await _plot_serviceRepository.InsertAsync(plot_service);
    }

    [AbpAuthorize(AppPermissions.Pages_Plot_service_Edit)]
    protected virtual async Task Update(CreateOrEditPlot_serviceDto input)
    {
        var plot_service = await _plot_serviceRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, plot_service);
    }

    [AbpAuthorize(AppPermissions.Pages_Plot_service_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        await _plot_serviceRepository.DeleteAsync(input.Id);
    }
}
