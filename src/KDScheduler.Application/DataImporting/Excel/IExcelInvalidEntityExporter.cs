using System.Collections.Generic;
using Abp.Dependency;
using KDScheduler.Dto;

namespace KDScheduler.DataImporting.Excel;

public interface IExcelInvalidEntityExporter<TEntityDto> : ITransientDependency
{
    FileDto ExportToFile(List<TEntityDto> entities);
}