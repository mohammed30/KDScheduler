using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Site_note.Importing.Dto;
using KDScheduler.Site_note.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Site_note
{

    public class ImportSite_notesToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Site_notesListExcelDataReader dataReader,
        InvalidSite_notesExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Site_notes> site_notesRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportSite_notesDto, Site_notesListExcelDataReader, InvalidSite_notesExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToSite_notesList";

    public override string SuccessMessageKey => "AllSite_notesSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportSite_notesDto entity)
    {
        var site_notes = objectMapper.Map<Site_notes>(entity);

        // Add your custom validation here.

        await site_notesRepository.InsertAsync(site_notes);
    }
}
}