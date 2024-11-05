using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Staff_holidays.Importing.Dto;
using KDScheduler.Staff_holidays.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Staff_holidays
{

    public class ImportStaff_holidayToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Staff_holidayListExcelDataReader dataReader,
        InvalidStaff_holidayExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Staff_holiday> staff_holidayRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportStaff_holidayDto, Staff_holidayListExcelDataReader, InvalidStaff_holidayExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToStaff_holidayList";

    public override string SuccessMessageKey => "AllStaff_holidaySuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportStaff_holidayDto entity)
    {
        var staff_holiday = objectMapper.Map<Staff_holiday>(entity);

        // Add your custom validation here.

        await staff_holidayRepository.InsertAsync(staff_holiday);
    }
}
}