using System.Collections.Generic;
using KDScheduler.CallOffs.Dtos;
using KDScheduler.Dto;

namespace KDScheduler.CallOffs.Exporting
{
    public interface ICalloffExcelExporter
    {
        FileDto ExportToFile(List<GetCalloffForViewDto> calloff, List<string> selectedColumns);
    }
}
