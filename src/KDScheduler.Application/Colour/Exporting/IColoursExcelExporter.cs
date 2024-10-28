using System.Collections.Generic;
using KDScheduler.Colour.Dtos;
using KDScheduler.Dto;

namespace KDScheduler.Colour.Exporting
{
    public interface IColoursExcelExporter
    {
        FileDto ExportToFile(List<GetColoursForViewDto> colours, List<string> selectedColumns);
    }
}