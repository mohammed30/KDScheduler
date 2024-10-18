using System.Collections.Generic;
using Abp;
using KDScheduler.Chat.Dto;
using KDScheduler.Dto;

namespace KDScheduler.Chat.Exporting
{
    public interface IChatMessageListExcelExporter
    {
        FileDto ExportToFile(UserIdentifier user, List<ChatMessageExportDto> messages);
    }
}
