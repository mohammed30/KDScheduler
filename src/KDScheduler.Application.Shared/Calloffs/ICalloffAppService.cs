using System.Linq;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Calloffs.Dtos;

namespace KDScheduler.Calloffs
{
    public interface ICalloffAppService : IApplicationService
    {
        Task<PagedResultDto<GetCalloffForViewDto>> GetAll(GetAllCalloffInput input);

        Task<GetCalloffForEditOutput> GetCalloffForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditCalloffDto input);

        Task Delete(EntityDto input);

        Task<PagedResultDto<VCalloffDto>> GetNextAvailableCalloffs();

        IQueryable<VCalloffDto> GetFilteredCalloffs();

        IQueryable<VCalloffDto> GetCalloffs();
    }
}
