using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Site_Contacts.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Site_Contacts
{
    public interface ISite_ContactAppService : IApplicationService
    {
        Task<PagedResultDto<GetSite_ContactForViewDto>> GetAll(GetAllSite_ContactInput input);

        Task<GetSite_ContactForViewDto> GetSite_ContactForView(int id);

        Task<GetSite_ContactForEditOutput> GetSite_ContactForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditSite_ContactDto input);

        Task Delete(EntityDto input);

    }
}