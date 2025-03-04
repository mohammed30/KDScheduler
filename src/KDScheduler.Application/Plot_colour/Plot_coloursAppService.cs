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
using KDScheduler.Colour;
using KDScheduler.Customers.Dtos;
using KDScheduler.Dto;
using KDScheduler.Exporting;
using KDScheduler.Plot_colour.Dtos;
using KDScheduler.Plot_services.Dtos;
using KDScheduler.Plots;
using KDScheduler.Sites;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;

namespace KDScheduler.Plot_colour
{
    [AbpAuthorize(AppPermissions.Pages_Plot_colours)]
    public class Plot_coloursAppService : KDSchedulerAppServiceBase, IPlot_coloursAppService
    {
        private readonly IRepository<Plot_colours> _plot_coloursRepository;
        private readonly IRepository<Colours> _coloursRepository;
        public Plot_coloursAppService(IRepository<Plot_colours> plot_coloursRepository,IRepository<Colours> coloursRepository)
        {
            _plot_coloursRepository = plot_coloursRepository;
            _coloursRepository = coloursRepository;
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
        public async Task<List<GetPlotColoursForViewDto>> GetPlotColoursByPlotIdAsync(string plotId)
        {
            try
            {
                // Convert string plotId to int
                if (!int.TryParse(plotId, out int inPlotId))
                {
                    throw new ArgumentException("Invalid Plot ID.");
                }

                // Query and group data
                var dbList = await _plot_coloursRepository.GetAll()
                    .Where(pc => pc.plotid == inPlotId) // Filter by Plot ID
                    .GroupBy(pc => new { pc.Service_name, pc.Sub_Service_Name, pc.Colour_ID,pc.Id }) // Group by columns
                    .Select(g => new
                    {   Id=g.Key.Id,
                        ServiceName = g.Key.Service_name,
                        SubServiceName = g.Key.Sub_Service_Name,
                        ColourId = g.Key.Colour_ID,
                        Qty = g.Count() // Count grouped records
                    })
                    .ToListAsync(); // Execute query

                // Get Colour Name and RGB values from "colours" table
                var colourIds = dbList.Select(d => d.ColourId).Distinct().ToList();
                var colours = await _coloursRepository.GetAll()
                    .Where(c => colourIds.Contains(c.Id))
                    .Select(c => new { c.Id, c.colour, c.rgb }) // Fetch Colour Name & RGB
                    .ToDictionaryAsync(c => c.Id, c => new { c.colour, c.rgb });

                // Map to DTO
                var results = dbList.Select(item => new GetPlotColoursForViewDto
                {
                    PlotColours = new Plot_coloursDto
                    {   Id=item.Id,
                        plotid = inPlotId, // Assigning plotId since it's grouped
                        Service_name = item.ServiceName,
                        Sub_Service_Name = item.SubServiceName,
                        Colour_ID = item.ColourId,
                        Colour_Name = colours.ContainsKey(item.ColourId) ? colours[item.ColourId].colour : "Unknown", // Assign Colour Name
                        HexColor = colours.ContainsKey(item.ColourId) ? ConvertRgbToHex(colours[item.ColourId].rgb) : "#CCCCCC" // Convert RGB to HEX
                    }
                }).ToList();

                return results;
            }
            catch (ArgumentException argEx)
            {
                Console.WriteLine($"[ERROR] Invalid input: {argEx.Message}");
                return new List<GetPlotColoursForViewDto>(); // Return empty list on input error
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[ERROR] Failed to retrieve plot colours: {ex.Message}");
                return new List<GetPlotColoursForViewDto>(); // Return empty list on general error
            }
        }

        private string ConvertRgbToHex(int rgb)
        {
            return $"#{rgb:X6}"; // Converts integer RGB to HEX format
        }
        //public async Task<List<GetPlotColoursForViewDto>> GetPlotColoursByPlotIdAsync(string plotId)
        //{
        //    try
        //    {
        //        // Convert string plotId to int
        //        if (!int.TryParse(plotId, out int inPlotId))
        //        {
        //            throw new ArgumentException("Invalid Plot ID.");
        //        }

        //        // Query and group data
        //        var dbList = await _plot_coloursRepository.GetAll()
        //            .Where(pc => pc.plotid == inPlotId) // Filter by Plot ID
        //            .GroupBy(pc => new { pc.Service_name, pc.Sub_Service_Name, pc.Colour_ID }) // Group by columns
        //            .Select(g => new
        //            {
        //                ServiceName = g.Key.Service_name,
        //                SubServiceName = g.Key.Sub_Service_Name,
        //                ColourId = g.Key.Colour_ID,
        //                Qty = g.Count() // Count grouped records
        //            })
        //            .ToListAsync(); // Execute query

        //        // Map to DTO
        //        var results = dbList.Select(item => new GetPlotColoursForViewDto
        //        {
        //            PlotColours = new Plot_coloursDto
        //            {
        //                plotid = inPlotId, // Assigning plotId since it's grouped
        //                Service_name = item.ServiceName,
        //                Sub_Service_Name = item.SubServiceName,
        //                Colour_ID = item.ColourId,
        //                // Add default values for other fields if needed
        //                // qty = item.Qty,
        //                // unit_cost = 0,
        //                // price = 0,
        //                // callref = "",
        //                // scheduled = null,
        //                // assigned = null,
        //                // completed = null,
        //                // houseID = 0,
        //                // status = ""
        //            }
        //        }).ToList();

        //        return results;
        //    }
        //    catch (ArgumentException argEx)
        //    {
        //        Console.WriteLine($"[ERROR] Invalid input: {argEx.Message}");
        //        return new List<GetPlotColoursForViewDto>(); // Return empty list on input error
        //    }
        //    catch (Exception ex)
        //    {
        //        Console.WriteLine($"[ERROR] Failed to retrieve plot colours: {ex.Message}");
        //        return new List<GetPlotColoursForViewDto>(); // Return empty list on general error
        //    }
        //}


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
