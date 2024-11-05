using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Text;
using Abp.Localization;
using Abp.Localization.Sources;
using System.Linq;
using Abp.Collections.Extensions;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Customers.Importing.Dto;

namespace KDScheduler.Customers
{
    public class CustomerListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportCustomerDto>(localizationManager), IExcelDataReader<ImportCustomerDto>
    {

        public List<ImportCustomerDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportCustomerDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var customer = new ImportCustomerDto();

        try
        {
            customer.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(customer.id), exceptionMessage));
            customer.company = GetRequiredValueFromRowOrNull(row, nameof(customer.company), exceptionMessage);
            customer.address_1 = GetRequiredValueFromRowOrNull(row, nameof(customer.address_1), exceptionMessage);
            customer.address_2 = GetRequiredValueFromRowOrNull(row, nameof(customer.address_2), exceptionMessage);
            customer.address_3 = GetRequiredValueFromRowOrNull(row, nameof(customer.address_3), exceptionMessage);
            customer.address_4 = GetRequiredValueFromRowOrNull(row, nameof(customer.address_4), exceptionMessage);
            customer.address_5 = GetRequiredValueFromRowOrNull(row, nameof(customer.address_5), exceptionMessage);
            customer.telephone = GetRequiredValueFromRowOrNull(row, nameof(customer.telephone), exceptionMessage);
            customer.mobile = GetRequiredValueFromRowOrNull(row, nameof(customer.mobile), exceptionMessage);
            customer.contact = GetRequiredValueFromRowOrNull(row, nameof(customer.contact), exceptionMessage);
            customer.email = GetRequiredValueFromRowOrNull(row, nameof(customer.email), exceptionMessage);
            customer.notes = GetRequiredValueFromRowOrNull(row, nameof(customer.notes), exceptionMessage);
            customer.status = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(customer.status), exceptionMessage));
            customer.fax = GetRequiredValueFromRowOrNull(row, nameof(customer.fax), exceptionMessage);
            customer.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(customer.deleted), exceptionMessage));

        }
        catch (Exception exception)
        {
            customer.Exception = exception.Message;
        }

        return customer;
    }

}
}