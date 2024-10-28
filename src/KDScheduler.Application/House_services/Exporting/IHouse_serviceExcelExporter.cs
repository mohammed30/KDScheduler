using System.Collections.Generic;
using KDScheduler.House_services.Dtos;
using KDScheduler.Dto;

namespace KDScheduler.House_services.Exporting
{
    public interface IHouse_serviceExcelExporter
    {
        FileDto ExportToFile(List<GetHouse_serviceForViewDto> house_service, List<string> selectedColumns);
    }
}