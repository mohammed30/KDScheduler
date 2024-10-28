using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Staffs.Importing.Dto;
using KDScheduler.Staffs.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Staffs
{

    public class ImportStaffToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        StaffListExcelDataReader dataReader,
        InvalidStaffExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Staff> staffRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportStaffDto, StaffListExcelDataReader, InvalidStaffExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToStaffList";

    public override string SuccessMessageKey => "AllStaffSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportStaffDto entity)
    {
        var staff = objectMapper.Map<Staff>(entity);

        // Add your custom validation here.

        await staffRepository.InsertAsync(staff);
    }
}
}