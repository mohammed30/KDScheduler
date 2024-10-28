using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Site_note.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Site_note
{
    public interface ISite_notesAppService : IApplicationService
    {
        Task<PagedResultDto<GetSite_notesForViewDto>> GetAll(GetAllSite_notesInput input);

        Task<GetSite_notesForViewDto> GetSite_notesForView(int id);

        Task<GetSite_notesForEditOutput> GetSite_notesForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditSite_notesDto input);

        Task Delete(EntityDto input);

    }
}