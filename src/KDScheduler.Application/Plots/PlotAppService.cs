using System;
using System.Linq;
using System.Linq.Dynamic.Core;
using Abp.Linq.Extensions;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using KDScheduler.Plots.Dtos;
using KDScheduler.Dto;
using Abp.Application.Services.Dto;
using KDScheduler.Authorization;
using Abp.Extensions;
using Abp.Authorization;
using Microsoft.EntityFrameworkCore;
using Abp.UI;
using KDScheduler.Storage;
using KDScheduler.Exporting;

namespace KDScheduler.Plots
{
    [AbpAuthorize(AppPermissions.Pages_Plot)]
    public class PlotAppService : KDSchedulerAppServiceBase, IPlotAppService
    {
        private readonly IRepository<Plot> _plotRepository;

        public PlotAppService(IRepository<Plot> plotRepository)
        {
            _plotRepository = plotRepository;

        }

        public virtual async Task<PagedResultDto<GetPlotForViewDto>> GetAll(GetAllPlotInput input)
        {

            var filteredPlot = _plotRepository.GetAll()
                        .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false || e.plot_ref.Contains(input.Filter) || e.house_name.Contains(input.Filter))
                        .WhereIf(input.MinidFilter != null, e => e.id >= input.MinidFilter)
                        .WhereIf(input.MaxidFilter != null, e => e.id <= input.MaxidFilter)
                        .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
                        .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.plot_refFilter), e => e.plot_ref.Contains(input.plot_refFilter))
                        .WhereIf(input.MinhouseidFilter != null, e => e.houseid >= input.MinhouseidFilter)
                        .WhereIf(input.MaxhouseidFilter != null, e => e.houseid <= input.MaxhouseidFilter)
                        .WhereIf(input.Minplot_statusFilter != null, e => e.plot_status >= input.Minplot_statusFilter)
                        .WhereIf(input.Maxplot_statusFilter != null, e => e.plot_status <= input.Maxplot_statusFilter)
                        .WhereIf(input.MincustomeridFilter != null, e => e.customerid >= input.MincustomeridFilter)
                        .WhereIf(input.MaxcustomeridFilter != null, e => e.customerid <= input.MaxcustomeridFilter)
                        .WhereIf(input.deletedFilter.HasValue && input.deletedFilter > -1, e => (input.deletedFilter == 1 && e.deleted) || (input.deletedFilter == 0 && !e.deleted))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.house_nameFilter), e => e.house_name.Contains(input.house_nameFilter))
                        .WhereIf(input.MintmpFilter != null, e => e.tmp >= input.MintmpFilter)
                        .WhereIf(input.MaxtmpFilter != null, e => e.tmp <= input.MaxtmpFilter);

            var pagedAndFilteredPlot = filteredPlot
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var plot = from o in pagedAndFilteredPlot
                       select new
                       {

                           o.id,
                           o.siteid,
                           o.plot_ref,
                           o.houseid,
                           o.plot_status,
                           o.customerid,
                           o.deleted,
                           o.house_name,
                           o.tmp,
                           Id = o.Id
                       };

            var totalCount = await filteredPlot.CountAsync();

            var dbList = await plot.ToListAsync();
            var results = new List<GetPlotForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetPlotForViewDto()
                {
                    Plot = new PlotDto
                    {

                        id = o.id,
                        siteid = o.siteid,
                        plot_ref = o.plot_ref,
                        houseid = o.houseid,
                        plot_status = o.plot_status,
                        customerid = o.customerid,
                        deleted = o.deleted,
                        house_name = o.house_name,
                        tmp = o.tmp,
                        Id = o.Id,
                    }
                };

                results.Add(res);
            }

            return new PagedResultDto<GetPlotForViewDto>(
                totalCount,
                results
            );

        }

        public virtual async Task<GetPlotForViewDto> GetPlotForView(int id)
        {
            var plot = await _plotRepository.GetAsync(id);

            var output = new GetPlotForViewDto { Plot = ObjectMapper.Map<PlotDto>(plot) };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Plot_Edit)]
        public virtual async Task<GetPlotForEditOutput> GetPlotForEdit(EntityDto input)
        {
            var plot = await _plotRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetPlotForEditOutput { Plot = ObjectMapper.Map<CreateOrEditPlotDto>(plot) };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditPlotDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Plot_Create)]
        protected virtual async Task Create(CreateOrEditPlotDto input)
        {
            var plot = ObjectMapper.Map<Plot>(input);

            if (AbpSession.TenantId != null)
            {
                plot.TenantId = (int)AbpSession.TenantId;
            }

            await _plotRepository.InsertAsync(plot);

        }

        [AbpAuthorize(AppPermissions.Pages_Plot_Edit)]
        protected virtual async Task Update(CreateOrEditPlotDto input)
        {
            var plot = await _plotRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, plot);

        }

        [AbpAuthorize(AppPermissions.Pages_Plot_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _plotRepository.DeleteAsync(input.Id);
        }

    }
}