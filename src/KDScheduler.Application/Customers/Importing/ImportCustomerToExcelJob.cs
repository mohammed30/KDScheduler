using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Customers.Importing.Dto;
using KDScheduler.Customers.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Customers
{

    public class ImportCustomerToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        CustomerListExcelDataReader dataReader,
        InvalidCustomerExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Customer> customerRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportCustomerDto, CustomerListExcelDataReader, InvalidCustomerExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToCustomerList";

    public override string SuccessMessageKey => "AllCustomerSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportCustomerDto entity)
    {
        var customer = objectMapper.Map<Customer>(entity);

        // Add your custom validation here.

        await customerRepository.InsertAsync(customer);
    }
}
}