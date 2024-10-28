using System.Collections.Generic;
using KDScheduler.Houses.Dtos;
using KDScheduler.Dto;

namespace KDScheduler.Houses.Exporting
{
    public interface IHouseExcelExporter
    {
        FileDto ExportToFile(List<GetHouseForViewDto> house, List<string> selectedColumns);
    }
}