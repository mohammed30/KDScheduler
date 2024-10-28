using System.Collections.Generic;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.Dto;

namespace KDScheduler.Calloffs.Exporting
{
    public interface ICalloffExcelExporter
    {
        FileDto ExportToFile(List<GetCalloffForViewDto> calloff, List<string> selectedColumns);
    }
}