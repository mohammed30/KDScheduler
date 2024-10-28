using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Staff_bankholidays.Importing.Dto;
using KDScheduler.Staff_bankholidays.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Staff_bankholidays
{

    public class ImportStaff_bankholidayToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Staff_bankholidayListExcelDataReader dataReader,
        InvalidStaff_bankholidayExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Staff_bankholiday> staff_bankholidayRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportStaff_bankholidayDto, Staff_bankholidayListExcelDataReader, InvalidStaff_bankholidayExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToStaff_bankholidayList";

    public override string SuccessMessageKey => "AllStaff_bankholidaySuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportStaff_bankholidayDto entity)
    {
        var staff_bankholiday = objectMapper.Map<Staff_bankholiday>(entity);

        // Add your custom validation here.

        await staff_bankholidayRepository.InsertAsync(staff_bankholiday);
    }
}
}