using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.EntityChanges.Dto;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace KDScheduler.EntityChanges
{
    public interface IEntityChangeAppService : IApplicationService
    {
        Task<ListResultDto<EntityAndPropertyChangeListDto>> GetEntityChangesByEntity(GetEntityChangesByEntityInput input);
    }
}
