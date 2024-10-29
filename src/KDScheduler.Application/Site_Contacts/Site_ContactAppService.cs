using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using Abp.UI;
using KDScheduler.Authorization;
using KDScheduler.Dto;
using KDScheduler.Exporting;
using KDScheduler.Site_Contacts.Dtos;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Site_Contacts
{
    [AbpAuthorize(AppPermissions.Pages_Site_Contact)]
    public class Site_ContactAppService : KDSchedulerAppServiceBase, ISite_ContactAppService
    {
        private readonly IRepository<Site_Contact> _site_ContactRepository;

        public Site_ContactAppService(IRepository<Site_Contact> site_ContactRepository)
        {
            _site_ContactRepository = site_ContactRepository;
        }

        public virtual async Task<PagedResultDto<GetSite_ContactForViewDto>> GetAll(
            GetAllSite_ContactInput input
        )
        {
            var filteredSite_Contact = _site_ContactRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e =>
                        false
                        || e.FullName.Contains(input.Filter)
                        || e.position.Contains(input.Filter)
                        || e.fax.Contains(input.Filter)
                        || e.notes.Contains(input.Filter)
                        || e.telephone.Contains(input.Filter)
                        || e.email.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(input.MinsiteIDFilter != null, e => e.siteID >= input.MinsiteIDFilter)
                .WhereIf(input.MaxsiteIDFilter != null, e => e.siteID <= input.MaxsiteIDFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.FullNameFilter),
                    e => e.FullName.Contains(input.FullNameFilter)
                )
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.positionFilter),
                    e => e.position.Contains(input.positionFilter)
                )
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.faxFilter),
                    e => e.fax.Contains(input.faxFilter)
                )
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.notesFilter),
                    e => e.notes.Contains(input.notesFilter)
                )
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.telephoneFilter),
                    e => e.telephone.Contains(input.telephoneFilter)
                )
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                )
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.emailFilter),
                    e => e.email.Contains(input.emailFilter)
                );

            var pagedAndFilteredSite_Contact = filteredSite_Contact
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var site_Contact =
                from o in pagedAndFilteredSite_Contact
                select new
                {
                    o.Id,
                    o.siteID,
                    o.FullName,
                    o.position,
                    o.fax,
                    o.notes,
                    o.telephone,
                    o.deleted,
                    o.email,
                };

            var totalCount = await filteredSite_Contact.CountAsync();

            var dbList = await site_Contact.ToListAsync();
            var results = new List<GetSite_ContactForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetSite_ContactForViewDto()
                {
                    Site_Contact = new Site_ContactDto
                    {
                        id = o.Id,
                        siteID = o.siteID,
                        FullName = o.FullName,
                        position = o.position,
                        fax = o.fax,
                        notes = o.notes,
                        telephone = o.telephone,
                        deleted = o.deleted,
                        email = o.email,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetSite_ContactForViewDto>(totalCount, results);
        }

        public virtual async Task<GetSite_ContactForViewDto> GetSite_ContactForView(int id)
        {
            var site_Contact = await _site_ContactRepository.GetAsync(id);

            var output = new GetSite_ContactForViewDto
            {
                Site_Contact = ObjectMapper.Map<Site_ContactDto>(site_Contact),
            };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Site_Contact_Edit)]
        public virtual async Task<GetSite_ContactForEditOutput> GetSite_ContactForEdit(
            EntityDto input
        )
        {
            var site_Contact = await _site_ContactRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetSite_ContactForEditOutput
            {
                Site_Contact = ObjectMapper.Map<CreateOrEditSite_ContactDto>(site_Contact),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditSite_ContactDto input)
        {
            if (input.Id == null)
            {
                await Create(input);
            }
            else
            {
                await Update(input);
            }
        }

        [AbpAuthorize(AppPermissions.Pages_Site_Contact_Create)]
        protected virtual async Task Create(CreateOrEditSite_ContactDto input)
        {
            var site_Contact = ObjectMapper.Map<Site_Contact>(input);

            if (AbpSession.TenantId != null)
            {
                site_Contact.TenantId = (int)AbpSession.TenantId;
            }

            await _site_ContactRepository.InsertAsync(site_Contact);
        }

        [AbpAuthorize(AppPermissions.Pages_Site_Contact_Edit)]
        protected virtual async Task Update(CreateOrEditSite_ContactDto input)
        {
            var site_Contact = await _site_ContactRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, site_Contact);
        }

        [AbpAuthorize(AppPermissions.Pages_Site_Contact_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _site_ContactRepository.DeleteAsync(input.Id);
        }
    }
}
