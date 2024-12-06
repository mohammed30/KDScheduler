using System.Collections.Generic;

using KDScheduler.Sites.Dtos;
using KDScheduler.Dto;

namespace KDScheduler.Sites.Exporting;

public interface ISiteExcelExporter
{
    FileDto ExportToFile(List<GetSiteForViewDto> site, List<string> selectedColumns);
}