using System;
using System.Linq;
using System.Linq.Dynamic.Core;
using Abp.Linq.Extensions;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using KDScheduler.Plot_service_deleteds.Dtos;
using KDScheduler.Dto;
using Abp.Application.Services.Dto;
using KDScheduler.Authorization;
using Abp.Extensions;
using Abp.Authorization;
using Microsoft.EntityFrameworkCore;
using Abp.UI;
using KDScheduler.Storage;
using KDScheduler.Exporting;

namespace KDScheduler.Plot_service_deleteds
{
    [AbpAuthorize(AppPermissions.Pages_Plot_service_deleted)]
    public class Plot_service_deletedAppService : KDSchedulerAppServiceBase, IPlot_service_deletedAppService
    {
        private readonly IRepository<Plot_service_deleted> _plot_service_deletedRepository;

        public Plot_service_deletedAppService(IRepository<Plot_service_deleted> plot_service_deletedRepository)
        {
            _plot_service_deletedRepository = plot_service_deletedRepository;

        }

        public virtual async Task<PagedResultDto<GetPlot_service_deletedForViewDto>> GetAll(GetAllPlot_service_deletedInput input)
        {

            var filteredPlot_service_deleted = _plot_service_deletedRepository.GetAll()
                        .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false || e.service_name.Contains(input.Filter) || e.assigned.Contains(input.Filter) || e.inisitals.Contains(input.Filter))
                        .WhereIf(input.MinidFilter != null, e => e.id >= input.MinidFilter)
                        .WhereIf(input.MaxidFilter != null, e => e.id <= input.MaxidFilter)
                        .WhereIf(input.MinserviceIDFilter != null, e => e.serviceID >= input.MinserviceIDFilter)
                        .WhereIf(input.MaxserviceIDFilter != null, e => e.serviceID <= input.MaxserviceIDFilter)
                        .WhereIf(input.MinpriceFilter != null, e => e.price >= input.MinpriceFilter)
                        .WhereIf(input.MaxpriceFilter != null, e => e.price <= input.MaxpriceFilter)
                        .WhereIf(input.MinhouseIDFilter != null, e => e.houseID >= input.MinhouseIDFilter)
                        .WhereIf(input.MaxhouseIDFilter != null, e => e.houseID <= input.MaxhouseIDFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.service_nameFilter), e => e.service_name.Contains(input.service_nameFilter))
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
                        .WhereIf(input.deletedFilter.HasValue && input.deletedFilter > -1, e => (input.deletedFilter == 1 && e.deleted) || (input.deletedFilter == 0 && !e.deleted))
                        .WhereIf(input.MinassignedidFilter != null, e => e.assignedid >= input.MinassignedidFilter)
                        .WhereIf(input.MaxassignedidFilter != null, e => e.assignedid <= input.MaxassignedidFilter)
                        .WhereIf(input.MinscheduledFilter != null, e => e.scheduled >= input.MinscheduledFilter)
                        .WhereIf(input.MaxscheduledFilter != null, e => e.scheduled <= input.MaxscheduledFilter)
                        .WhereIf(input.MincompletedFilter != null, e => e.completed >= input.MincompletedFilter)
                        .WhereIf(input.MaxcompletedFilter != null, e => e.completed <= input.MaxcompletedFilter)
                        .WhereIf(input.MinsellFilter != null, e => e.sell >= input.MinsellFilter)
                        .WhereIf(input.MaxsellFilter != null, e => e.sell <= input.MaxsellFilter)
                        .WhereIf(input.MintimeFilter != null, e => e.time >= input.MintimeFilter)
                        .WhereIf(input.MaxtimeFilter != null, e => e.time <= input.MaxtimeFilter)
                        .WhereIf(input.Mincalloffid_removeFilter != null, e => e.calloffid_remove >= input.Mincalloffid_removeFilter)
                        .WhereIf(input.Maxcalloffid_removeFilter != null, e => e.calloffid_remove <= input.Maxcalloffid_removeFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.assignedFilter), e => e.assigned.Contains(input.assignedFilter))
                        .WhereIf(input.MincallrefFilter != null, e => e.callref >= input.MincallrefFilter)
                        .WhereIf(input.MaxcallrefFilter != null, e => e.callref <= input.MaxcallrefFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.inisitalsFilter), e => e.inisitals.Contains(input.inisitalsFilter))
                        .WhereIf(input.permetreFilter.HasValue && input.permetreFilter > -1, e => (input.permetreFilter == 1 && e.permetre) || (input.permetreFilter == 0 && !e.permetre))
                        .WhereIf(input.MinqtyFilter != null, e => e.qty >= input.MinqtyFilter)
                        .WhereIf(input.MaxqtyFilter != null, e => e.qty <= input.MaxqtyFilter)
                        .WhereIf(input.Minunit_costFilter != null, e => e.unit_cost >= input.Minunit_costFilter)
                        .WhereIf(input.Maxunit_costFilter != null, e => e.unit_cost <= input.Maxunit_costFilter)
                        .WhereIf(input.Minqty_completeFilter != null, e => e.qty_complete >= input.Minqty_completeFilter)
                        .WhereIf(input.Maxqty_completeFilter != null, e => e.qty_complete <= input.Maxqty_completeFilter)
                        .WhereIf(input.duplicatedFilter.HasValue && input.duplicatedFilter > -1, e => (input.duplicatedFilter == 1 && e.duplicated) || (input.duplicatedFilter == 0 && !e.duplicated))
                        .WhereIf(input.MinorigidFilter != null, e => e.origid >= input.MinorigidFilter)
                        .WhereIf(input.MaxorigidFilter != null, e => e.origid <= input.MaxorigidFilter);

            var pagedAndFilteredPlot_service_deleted = filteredPlot_service_deleted
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var plot_service_deleted = from o in pagedAndFilteredPlot_service_deleted
                                       select new
                                       {

                                           o.id,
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
                                           o.origid,
                                           Id = o.Id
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

                        id = o.id,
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
                        origid = o.origid,
                        Id = o.Id,
                    }
                };

                results.Add(res);
            }

            return new PagedResultDto<GetPlot_service_deletedForViewDto>(
                totalCount,
                results
            );

        }

        public virtual async Task<GetPlot_service_deletedForViewDto> GetPlot_service_deletedForView(int id)
        {
            var plot_service_deleted = await _plot_service_deletedRepository.GetAsync(id);

            var output = new GetPlot_service_deletedForViewDto { Plot_service_deleted = ObjectMapper.Map<Plot_service_deletedDto>(plot_service_deleted) };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Plot_service_deleted_Edit)]
        public virtual async Task<GetPlot_service_deletedForEditOutput> GetPlot_service_deletedForEdit(EntityDto input)
        {
            var plot_service_deleted = await _plot_service_deletedRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetPlot_service_deletedForEditOutput { Plot_service_deleted = ObjectMapper.Map<CreateOrEditPlot_service_deletedDto>(plot_service_deleted) };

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
            var plot_service_deleted = await _plot_service_deletedRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, plot_service_deleted);

        }

        [AbpAuthorize(AppPermissions.Pages_Plot_service_deleted_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _plot_service_deletedRepository.DeleteAsync(input.Id);
        }

    }
}