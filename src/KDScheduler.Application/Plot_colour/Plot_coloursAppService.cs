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
using KDScheduler.Plot_colour.Dtos;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Plot_colour
{
    [AbpAuthorize(AppPermissions.Pages_Plot_colours)]
    public class Plot_coloursAppService : KDSchedulerAppServiceBase, IPlot_coloursAppService
    {
        private readonly IRepository<Plot_colours> _plot_coloursRepository;

        public Plot_coloursAppService(IRepository<Plot_colours> plot_coloursRepository)
        {
            _plot_coloursRepository = plot_coloursRepository;
        }

        public virtual async Task<PagedResultDto<GetPlot_coloursForViewDto>> GetAll(
            GetAllPlot_coloursInput input
        )
        {
            var filteredPlot_colours = _plot_coloursRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e =>
                        false
                        || e.Service_name.Contains(input.Filter)
                        || e.Sub_Service_Name.Contains(input.Filter)
                )
                .WhereIf(input.MinIDFilter != null, e => e.Id >= input.MinIDFilter)
                .WhereIf(input.MaxIDFilter != null, e => e.Id <= input.MaxIDFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Service_nameFilter),
                    e => e.Service_name.Contains(input.Service_nameFilter)
                )
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Sub_Service_NameFilter),
                    e => e.Sub_Service_Name.Contains(input.Sub_Service_NameFilter)
                )
                .WhereIf(
                    input.MinColour_IDFilter != null,
                    e => e.Colour_ID >= input.MinColour_IDFilter
                )
                .WhereIf(
                    input.MaxColour_IDFilter != null,
                    e => e.Colour_ID <= input.MaxColour_IDFilter
                )
                .WhereIf(input.MinplotidFilter != null, e => e.plotid >= input.MinplotidFilter)
                .WhereIf(input.MaxplotidFilter != null, e => e.plotid <= input.MaxplotidFilter);

            var pagedAndFilteredPlot_colours = filteredPlot_colours
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var plot_colours =
                from o in pagedAndFilteredPlot_colours
                select new
                {
                    o.Id,
                    o.Service_name,
                    o.Sub_Service_Name,
                    o.Colour_ID,
                    o.plotid,
                };

            var totalCount = await filteredPlot_colours.CountAsync();

            var dbList = await plot_colours.ToListAsync();
            var results = new List<GetPlot_coloursForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetPlot_coloursForViewDto()
                {
                    Plot_colours = new Plot_coloursDto
                    {
                        Service_name = o.Service_name,
                        Sub_Service_Name = o.Sub_Service_Name,
                        Colour_ID = o.Colour_ID,
                        plotid = o.plotid,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetPlot_coloursForViewDto>(totalCount, results);
        }

        public virtual async Task<GetPlot_coloursForViewDto> GetPlot_coloursForView(int id)
        {
            var plot_colours = await _plot_coloursRepository.GetAsync(id);

            var output = new GetPlot_coloursForViewDto
            {
                Plot_colours = ObjectMapper.Map<Plot_coloursDto>(plot_colours),
            };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Plot_colours_Edit)]
        public virtual async Task<GetPlot_coloursForEditOutput> GetPlot_coloursForEdit(
            EntityDto input
        )
        {
            var plot_colours = await _plot_coloursRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetPlot_coloursForEditOutput
            {
                Plot_colours = ObjectMapper.Map<CreateOrEditPlot_coloursDto>(plot_colours),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditPlot_coloursDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Plot_colours_Create)]
        protected virtual async Task Create(CreateOrEditPlot_coloursDto input)
        {
            var plot_colours = ObjectMapper.Map<Plot_colours>(input);

            if (AbpSession.TenantId != null)
            {
                plot_colours.TenantId = (int)AbpSession.TenantId;
            }

            await _plot_coloursRepository.InsertAsync(plot_colours);
        }

        [AbpAuthorize(AppPermissions.Pages_Plot_colours_Edit)]
        protected virtual async Task Update(CreateOrEditPlot_coloursDto input)
        {
            var plot_colours = await _plot_coloursRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, plot_colours);
        }

        [AbpAuthorize(AppPermissions.Pages_Plot_colours_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _plot_coloursRepository.DeleteAsync(input.Id);
        }
    }
}
