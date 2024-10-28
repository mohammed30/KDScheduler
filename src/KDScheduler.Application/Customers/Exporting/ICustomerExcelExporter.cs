using System.Collections.Generic;
using KDScheduler.Customers.Dtos;
using KDScheduler.Dto;

namespace KDScheduler.Customers.Exporting
{
    public interface ICustomerExcelExporter
    {
        FileDto ExportToFile(List<GetCustomerForViewDto> customer, List<string> selectedColumns);
    }
}