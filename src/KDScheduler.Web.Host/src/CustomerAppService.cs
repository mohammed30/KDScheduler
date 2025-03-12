using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PlotPagedResult = Plot.Models.PlotPagedResult<System.Collections.Generic.Dictionary<string, object>>;
using Plot.Models;
using Plot.Services;
using Plot.Exceptions;

namespace Plot.Services
{
    public class CustomerAppService
    {
        private readonly IPlotRepository _plotRepository;
        private readonly IPlotServiceRepository _plotServiceRepository;
        private readonly IPlotColoursRepository _plot_coloursRepository;
        private readonly IColoursRepository _coloursRepository;

        public CustomerAppService(IPlotRepository plotRepository, IPlotServiceRepository plotServiceRepository, IPlotColoursRepository plot_coloursRepository, IColoursRepository coloursRepository)
        {
            _plotRepository = plotRepository;
            _plotServiceRepository = plotServiceRepository;
            _plot_coloursRepository = plot_coloursRepository;
            _coloursRepository = coloursRepository;
        }

        public async Task<PlotPagedResult<Dictionary<string, object>>> GetFilteredGridData(
            string siteId, string strpageNumber, string strpageSize, string filterService, string filterColor)
        {
            try
            {
                int inSiteId = Convert.ToInt32(siteId);
                int pageNumber = int.Parse(strpageNumber);
                int pageSize = int.Parse(strpageSize);

                // Start with the base query
                var query = from plot in _plotRepository.GetAll()
                            join plotService in _plotServiceRepository.GetAll()
                                on plot.Id equals plotService.plotid into plotServices
                            where plot.siteid == inSiteId && !plot.deleted
                            select new
                            {
                                Plot = new
                                {
                                    plot.Id,
                                    plot.plot_ref,
                                    plot.house_name,
                                },
                                Services = plotServices
                                    .Where(ps => !ps.deleted)
                                    .Select(ps => new
                                    {
                                        ps.service_name,
                                        ps.scheduled,
                                        ps.status,
                                        ps.callref,
                                        ps.price,
                                        ps.Id,
                                        ColourData = (from plotColor in _plot_coloursRepository.GetAll()
                                                      join color in _coloursRepository.GetAll()
                                                 on plotColor.Colour_ID equals color.Id
                                                      where plotColor.plotid == ps.plotid &&
                                                       plotColor.Service_name == ps.service_name
                                                      select new
                                                      {
                                                          color.rgb
                                                      }).Distinct().ToList()
                                    })
                            };

                // Apply filtering
                string normalizedService = filterService?.Replace(" ", string.Empty).Replace("-", string.Empty);
                
                // Parse the filterColor string to integer for RGB comparison
                int? filterColorInt = null;
                if (!string.IsNullOrEmpty(filterColor))
                {
                    filterColorInt = int.Parse(filterColor);
                }

                if (!string.IsNullOrEmpty(normalizedService) && filterColorInt.HasValue)
                {
                    query = query.Where(x =>
                        x.Services.Any(s =>
                            s.service_name.Replace(" ", string.Empty).Replace("-", string.Empty) == normalizedService &&
                            s.ColourData.Any(c => c.rgb == filterColorInt.Value)
                        )
                    );
                }
                else if (!string.IsNullOrEmpty(normalizedService))
                {
                    query = query.Where(x =>
                        x.Services.Any(s =>
                            s.service_name.Replace(" ", string.Empty).Replace("-", string.Empty) == normalizedService
                        )
                    );
                }
                else if (filterColorInt.HasValue)
                {
                    query = query.Where(x =>
                        x.Services.Any(s =>
                            s.ColourData.Any(c => c.rgb == filterColorInt.Value)
                        )
                    );
                }

                // Get total count for pagination
                var totalCount = await query.CountAsync();

                // Apply pagination
                var paginatedData = await query
                    .OrderBy(x => x.Plot.plot_ref.Length)
                    .ThenBy(x => x.Plot.plot_ref)
                    .Skip((pageNumber - 1) * pageSize)
                    .Take(pageSize)
                    .ToListAsync();

                // Get service headers with colors (same as initial load)
                var serviceColorMap = await (from plotService in _plotServiceRepository.GetAll()
                                             join plotColor in _plot_coloursRepository.GetAll()
                                             on new { plotService.plotid, ServiceName = plotService.service_name }
                                             equals new { plotColor.plotid, ServiceName = plotColor.Service_name }
                                             join color in _coloursRepository.GetAll()
                                             on plotColor.Colour_ID equals color.Id
                                             where plotService.siteid == inSiteId && !plotService.deleted
                                             group color.rgb by plotService.service_name into g
                                             select new
                                             {
                                                 ServiceName = g.Key,
                                                 Colors = g.Distinct().ToList()
                                             }).ToListAsync();

                var serviceHeaders = serviceColorMap.Select(sc =>
                {
                    var serviceName = sc.ServiceName.Replace(" ", string.Empty).Replace("-", string.Empty);
                    var uniqueColors = sc.Colors
                        .Select(rgb => $"#{rgb.ToString("X6")}")
                        .Distinct()
                        .ToList();
                    return $"{serviceName}:{string.Join(",", uniqueColors)}";
                }).ToList();

                // Transform the data (same as initial load)
                var results = new List<Dictionary<string, object>>();
                foreach (var item in paginatedData)
                {
                    var plotDict = new Dictionary<string, object>
                    {
                        { "plotid", item.Plot.Id },
                        { "plot_Number", item.Plot.plot_ref?.PadRight(10) ?? "".PadRight(10) },
                        { "house_Type", item.Plot.house_name?.PadRight(30) ?? "".PadRight(30) }
                    };

                    foreach (var service in item.Services)
                    {
                        var serviceName = service.service_name.Replace(" ", string.Empty).Replace("-", string.Empty);
                        string formattedValue;

                        if (service.scheduled != DateTime.MinValue && service.scheduled != default(DateTime))
                        {
                            formattedValue = $"{service.status};{service.callref};{service.price:F2};{service.scheduled:dd/MM};{(service.status > 5 ? 1 : 0)};{(service.status > 0 ? 1 : 0)}";
                        }
                        else
                        {
                            formattedValue = $"{service.status};{service.callref};{service.price:F2}";
                        }

                        var hexColors = service.ColourData
                            .Select(c => $"#{c.rgb.ToString("X6")}")
                            .Distinct()
                            .ToList();

                        if (hexColors.Any())
                        {
                            formattedValue = $"{formattedValue}:{string.Join(",", hexColors)}";
                        }

                        plotDict[serviceName] = formattedValue;
                    }

                    results.Add(plotDict);
                }

                return new PlotPagedResult<Dictionary<string, object>>
                {
                    TotalCount = totalCount,
                    Data = results,
                    ExtraInfo = string.Join("|", serviceHeaders)
                };
            }
            catch (Exception ex)
            {
                //_logger.Error($"Error in GetFilteredGridData: {ex.Message}", ex);
                throw new UserFriendlyException("An error occurred while fetching filtered grid data.");
            }
        }
    }
} 