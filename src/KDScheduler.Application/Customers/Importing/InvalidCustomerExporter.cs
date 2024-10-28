using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Customers.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Customers
{
    public class InvalidCustomerExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportCustomerDto>
    {
        public FileDto ExportToFile(List<ImportCustomerDto> customerList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var customer in customerList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", customer.Exception},
                    {"id", customer.id},
                    {"company", customer.company},
                    {"address_1", customer.address_1},
                    {"address_2", customer.address_2},
                    {"address_3", customer.address_3},
                    {"address_4", customer.address_4},
                    {"address_5", customer.address_5},
                    {"telephone", customer.telephone},
                    {"mobile", customer.mobile},
                    {"contact", customer.contact},
                    {"email", customer.email},
                    {"notes", customer.notes},
                    {"status", customer.status},
                    {"fax", customer.fax},
                    {"deleted", customer.deleted}
                });
        }

        return CreateExcelPackage("InvalidCustomerImportList.xlsx", items);
    }
}
}