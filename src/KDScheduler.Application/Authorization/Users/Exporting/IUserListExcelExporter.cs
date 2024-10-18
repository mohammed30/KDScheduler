using System.Collections.Generic;
using KDScheduler.Authorization.Users.Dto;
using KDScheduler.Dto;

namespace KDScheduler.Authorization.Users.Exporting
{
    public interface IUserListExcelExporter
    {
        FileDto ExportToFile(List<UserListDto> userListDtos, List<string> selectedColumns);
    }
}