using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Site_Contacts.Importing.Dto;
using KDScheduler.Site_Contacts.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Site_Contacts
{

    public class ImportSite_ContactToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Site_ContactListExcelDataReader dataReader,
        InvalidSite_ContactExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Site_Contact> site_ContactRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportSite_ContactDto, Site_ContactListExcelDataReader, InvalidSite_ContactExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToSite_ContactList";

    public override string SuccessMessageKey => "AllSite_ContactSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportSite_ContactDto entity)
    {
        var site_Contact = objectMapper.Map<Site_Contact>(entity);

        // Add your custom validation here.

        await site_ContactRepository.InsertAsync(site_Contact);
    }
}
}