using System;
using System.Linq;
using System.Linq.Dynamic.Core;
using Abp.Linq.Extensions;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using KDScheduler.Sites.Exporting;
using KDScheduler.Sites.Dtos;
using KDScheduler.Dto;
using Abp.Application.Services.Dto;
using KDScheduler.Authorization;
using Abp.Extensions;
using Abp.Authorization;
using Microsoft.EntityFrameworkCore;
using Abp.UI;
using KDScheduler.Storage;
using KDScheduler.Exporting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using KDScheduler.CallOffs;

namespace KDScheduler.Sites;

[AbpAuthorize(AppPermissions.Pages_Site)]
public class SiteAppService : KDSchedulerAppServiceBase, ISiteAppService
{
    private readonly IRepository<Site> _siteRepository;
    private readonly IRepository<Customers.Customer> _customerRepository;
    private readonly IRepository<Plot_services.Plot_service> _plotServiceRepository;
    private readonly ISiteExcelExporter _siteExcelExporter;

    public SiteAppService(IRepository<Site> siteRepository, IRepository<Customers.Customer> customerRepository, IRepository<Plot_services.Plot_service> plotServiceRepository, ISiteExcelExporter siteExcelExporter)
    {
        _siteRepository = siteRepository;
        _siteExcelExporter = siteExcelExporter;
        _plotServiceRepository = plotServiceRepository;
        _customerRepository = customerRepository;

    }

    public virtual async Task<PagedResultDto<GetSiteForViewDto>> GetAll(GetAllSiteInput input)
    {

        var filteredSite = _siteRepository.GetAll()
                    .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false || e.company.Contains(input.Filter) || e.site_name.Contains(input.Filter) || e.site_address_1.Contains(input.Filter) || e.site_address_2.Contains(input.Filter) || e.site_address_3.Contains(input.Filter) || e.site_address_4.Contains(input.Filter) || e.site_address_5.Contains(input.Filter) || e.purchase_order.Contains(input.Filter) || e.payment_terms.Contains(input.Filter) || e.notes_site.Contains(input.Filter) || e.notes_internal.Contains(input.Filter) || e.createdby.Contains(input.Filter) || e.notes_preplaster.Contains(input.Filter) || e.notes_ext_frames.Contains(input.Filter) || e.notes_int_frames.Contains(input.Filter) || e.notes_Sanitary.Contains(input.Filter) || e.notes_part_skiting.Contains(input.Filter))
                        .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                        .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                        .WhereIf(input.MincustomeridFilter != null, e => e.customerid >= input.MincustomeridFilter)
                        .WhereIf(input.MaxcustomeridFilter != null, e => e.customerid <= input.MaxcustomeridFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.companyFilter), e => e.company.Contains(input.companyFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.site_nameFilter), e => e.site_name.Contains(input.site_nameFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_1Filter), e => e.site_address_1.Contains(input.site_address_1Filter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_2Filter), e => e.site_address_2.Contains(input.site_address_2Filter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_3Filter), e => e.site_address_3.Contains(input.site_address_3Filter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_4Filter), e => e.site_address_4.Contains(input.site_address_4Filter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_5Filter), e => e.site_address_5.Contains(input.site_address_5Filter))
                        .WhereIf(input.Minsite_statusFilter != null, e => e.site_status >= input.Minsite_statusFilter)
                        .WhereIf(input.Maxsite_statusFilter != null, e => e.site_status <= input.Maxsite_statusFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.purchase_orderFilter), e => e.purchase_order.Contains(input.purchase_orderFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.payment_termsFilter), e => e.payment_terms.Contains(input.payment_termsFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.notes_siteFilter), e => e.notes_site.Contains(input.notes_siteFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.notes_internalFilter), e => e.notes_internal.Contains(input.notes_internalFilter))
                        .WhereIf(input.Mincalloff_noticeFilter != null, e => e.calloff_notice >= input.Mincalloff_noticeFilter)
                        .WhereIf(input.Maxcalloff_noticeFilter != null, e => e.calloff_notice <= input.Maxcalloff_noticeFilter)
                        .WhereIf(input.deletedFilter.HasValue && input.deletedFilter > -1, e => (input.deletedFilter == 1 && e.deleted) || (input.deletedFilter == 0 && !e.deleted))
                        .WhereIf(input.Mindate_startFilter != null, e => e.date_start >= input.Mindate_startFilter)
                        .WhereIf(input.Maxdate_startFilter != null, e => e.date_start <= input.Maxdate_startFilter)
                        .WhereIf(input.Mindate_completeFilter != null, e => e.date_complete >= input.Mindate_completeFilter)
                        .WhereIf(input.Maxdate_completeFilter != null, e => e.date_complete <= input.Maxdate_completeFilter)
                        .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
                        .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
                        .WhereIf(input.MincompleteFilter != null, e => e.complete >= input.MincompleteFilter)
                        .WhereIf(input.MaxcompleteFilter != null, e => e.complete <= input.MaxcompleteFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.createdbyFilter), e => e.createdby.Contains(input.createdbyFilter))
                        .WhereIf(input.MincreateddateFilter != null, e => e.createddate >= input.MincreateddateFilter)
                        .WhereIf(input.MaxcreateddateFilter != null, e => e.createddate <= input.MaxcreateddateFilter)
                        .WhereIf(input.disable_noFilter.HasValue && input.disable_noFilter > -1, e => (input.disable_noFilter == 1 && e.disable_no) || (input.disable_noFilter == 0 && !e.disable_no))
                        .WhereIf(input.Minvalidation1Filter != null, e => e.validation1 >= input.Minvalidation1Filter)
                        .WhereIf(input.Maxvalidation1Filter != null, e => e.validation1 <= input.Maxvalidation1Filter)
                        .WhereIf(input.Minvalidation2Filter != null, e => e.validation2 >= input.Minvalidation2Filter)
                        .WhereIf(input.Maxvalidation2Filter != null, e => e.validation2 <= input.Maxvalidation2Filter)
                        .WhereIf(input.Minvalidation3Filter != null, e => e.validation3 >= input.Minvalidation3Filter)
                        .WhereIf(input.Maxvalidation3Filter != null, e => e.validation3 <= input.Maxvalidation3Filter)
                        .WhereIf(input.Minvalidation4Filter != null, e => e.validation4 >= input.Minvalidation4Filter)
                        .WhereIf(input.Maxvalidation4Filter != null, e => e.validation4 <= input.Maxvalidation4Filter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.notes_preplasterFilter), e => e.notes_preplaster.Contains(input.notes_preplasterFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.notes_ext_framesFilter), e => e.notes_ext_frames.Contains(input.notes_ext_framesFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.notes_int_framesFilter), e => e.notes_int_frames.Contains(input.notes_int_framesFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.notes_SanitaryFilter), e => e.notes_Sanitary.Contains(input.notes_SanitaryFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.notes_part_skitingFilter), e => e.notes_part_skiting.Contains(input.notes_part_skitingFilter))
                        .WhereIf(input.MinqslimitFilter != null, e => e.qslimit >= input.MinqslimitFilter)
                        .WhereIf(input.MaxqslimitFilter != null, e => e.qslimit <= input.MaxqslimitFilter)
                        .WhereIf(input.Complete_OverideFilter.HasValue && input.Complete_OverideFilter > -1, e => (input.Complete_OverideFilter == 1 && e.Complete_Overide) || (input.Complete_OverideFilter == 0 && !e.Complete_Overide));

        var pagedAndFilteredSite = filteredSite
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var site = from o in pagedAndFilteredSite
                   select new
                   {

                       //o.Id,
                       o.customerid,
                       o.company,
                       o.site_name,
                       o.site_address_1,
                       o.site_address_2,
                       o.site_address_3,
                       o.site_address_4,
                       o.site_address_5,
                       o.site_status,
                       o.purchase_order,
                       o.payment_terms,
                       o.notes_site,
                       o.notes_internal,
                       o.calloff_notice,
                       o.deleted,
                       o.date_start,
                       o.date_complete,
                       o.status,
                       o.complete,
                       o.createdby,
                       o.createddate,
                       o.disable_no,
                       o.validation1,
                       o.validation2,
                       o.validation3,
                       o.validation4,
                       o.notes_preplaster,
                       o.notes_ext_frames,
                       o.notes_int_frames,
                       o.notes_Sanitary,
                       o.notes_part_skiting,
                       o.qslimit,
                       o.Complete_Overide,
                       Id = o.Id
                   };

        var totalCount = await filteredSite.CountAsync();

        var dbList = await site.ToListAsync();
        var results = new List<GetSiteForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetSiteForViewDto()
            {
                Site = new SiteDto
                {

                    //id = o.id,
                    customerid = o.customerid,
                    company = o.company,
                    site_name = o.site_name,
                    site_address_1 = o.site_address_1,
                    site_address_2 = o.site_address_2,
                    site_address_3 = o.site_address_3,
                    site_address_4 = o.site_address_4,
                    site_address_5 = o.site_address_5,
                    site_status = o.site_status,
                    purchase_order = o.purchase_order,
                    payment_terms = o.payment_terms,
                    notes_site = o.notes_site,
                    notes_internal = o.notes_internal,
                    calloff_notice = o.calloff_notice,
                    deleted = o.deleted,
                    date_start = o.date_start,
                    date_complete = o.date_complete,
                    status = o.status,
                    complete = o.complete,
                    createdby = o.createdby,
                    createddate = o.createddate,
                    disable_no = o.disable_no,
                    validation1 = o.validation1,
                    validation2 = o.validation2,
                    validation3 = o.validation3,
                    validation4 = o.validation4,
                    notes_preplaster = o.notes_preplaster,
                    notes_ext_frames = o.notes_ext_frames,
                    notes_int_frames = o.notes_int_frames,
                    notes_Sanitary = o.notes_Sanitary,
                    notes_part_skiting = o.notes_part_skiting,
                    qslimit = o.qslimit,
                    Complete_Overide = o.Complete_Overide,
                    Id = o.Id,
                }
            };

            results.Add(res);
        }

        return new PagedResultDto<GetSiteForViewDto>(
            totalCount,
            results
        );

    }

    [AbpAuthorize(AppPermissions.Pages_Site_Edit)]
    public virtual async Task<GetSiteForEditOutput> GetSiteForEdit(EntityDto input)
    {
        var site = await _siteRepository.FirstOrDefaultAsync(input.Id);

        var output = new GetSiteForEditOutput { Site = ObjectMapper.Map<CreateOrEditSiteDto>(site) };

        return output;
    }

    public virtual async Task CreateOrEdit(CreateOrEditSiteDto input)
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

    [AbpAuthorize(AppPermissions.Pages_Site_Create)]
    protected virtual async Task Create(CreateOrEditSiteDto input)
    {
        var site = ObjectMapper.Map<Site>(input);

        if (AbpSession.TenantId != null)
        {
            site.TenantId = (int)AbpSession.TenantId;
        }

        await _siteRepository.InsertAsync(site);

    }

    [AbpAuthorize(AppPermissions.Pages_Site_Edit)]
    protected virtual async Task Update(CreateOrEditSiteDto input)
    {
        var site = await _siteRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, site);

    }

    [AbpAuthorize(AppPermissions.Pages_Site_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        await _siteRepository.DeleteAsync(input.Id);
    }

    public virtual async Task<FileDto> GetSiteToExcel(GetAllSiteForExcelInput input)
    {

        var filteredSite = (await _siteRepository.GetAllReadonlyAsync())
                    .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false || e.company.Contains(input.Filter) || e.site_name.Contains(input.Filter) || e.site_address_1.Contains(input.Filter) || e.site_address_2.Contains(input.Filter) || e.site_address_3.Contains(input.Filter) || e.site_address_4.Contains(input.Filter) || e.site_address_5.Contains(input.Filter) || e.purchase_order.Contains(input.Filter) || e.payment_terms.Contains(input.Filter) || e.notes_site.Contains(input.Filter) || e.notes_internal.Contains(input.Filter) || e.createdby.Contains(input.Filter) || e.notes_preplaster.Contains(input.Filter) || e.notes_ext_frames.Contains(input.Filter) || e.notes_int_frames.Contains(input.Filter) || e.notes_Sanitary.Contains(input.Filter) || e.notes_part_skiting.Contains(input.Filter))
                    .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                    .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                    .WhereIf(input.MincustomeridFilter != null, e => e.customerid >= input.MincustomeridFilter)
                    .WhereIf(input.MaxcustomeridFilter != null, e => e.customerid <= input.MaxcustomeridFilter)
                    .WhereIf(!string.IsNullOrWhiteSpace(input.companyFilter), e => e.company.Contains(input.companyFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.site_nameFilter), e => e.site_name.Contains(input.site_nameFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_1Filter), e => e.site_address_1.Contains(input.site_address_1Filter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_2Filter), e => e.site_address_2.Contains(input.site_address_2Filter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_3Filter), e => e.site_address_3.Contains(input.site_address_3Filter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_4Filter), e => e.site_address_4.Contains(input.site_address_4Filter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.site_address_5Filter), e => e.site_address_5.Contains(input.site_address_5Filter))
                    .WhereIf(input.Minsite_statusFilter != null, e => e.site_status >= input.Minsite_statusFilter)
                    .WhereIf(input.Maxsite_statusFilter != null, e => e.site_status <= input.Maxsite_statusFilter)
                    .WhereIf(!string.IsNullOrWhiteSpace(input.purchase_orderFilter), e => e.purchase_order.Contains(input.purchase_orderFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.payment_termsFilter), e => e.payment_terms.Contains(input.payment_termsFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.notes_siteFilter), e => e.notes_site.Contains(input.notes_siteFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.notes_internalFilter), e => e.notes_internal.Contains(input.notes_internalFilter))
                    .WhereIf(input.Mincalloff_noticeFilter != null, e => e.calloff_notice >= input.Mincalloff_noticeFilter)
                    .WhereIf(input.Maxcalloff_noticeFilter != null, e => e.calloff_notice <= input.Maxcalloff_noticeFilter)
                    .WhereIf(input.deletedFilter.HasValue && input.deletedFilter > -1, e => (input.deletedFilter == 1 && e.deleted) || (input.deletedFilter == 0 && !e.deleted))
                    .WhereIf(input.Mindate_startFilter != null, e => e.date_start >= input.Mindate_startFilter)
                    .WhereIf(input.Maxdate_startFilter != null, e => e.date_start <= input.Maxdate_startFilter)
                    .WhereIf(input.Mindate_completeFilter != null, e => e.date_complete >= input.Mindate_completeFilter)
                    .WhereIf(input.Maxdate_completeFilter != null, e => e.date_complete <= input.Maxdate_completeFilter)
                    .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
                    .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
                    .WhereIf(input.MincompleteFilter != null, e => e.complete >= input.MincompleteFilter)
                    .WhereIf(input.MaxcompleteFilter != null, e => e.complete <= input.MaxcompleteFilter)
                    .WhereIf(!string.IsNullOrWhiteSpace(input.createdbyFilter), e => e.createdby.Contains(input.createdbyFilter))
                    .WhereIf(input.MincreateddateFilter != null, e => e.createddate >= input.MincreateddateFilter)
                    .WhereIf(input.MaxcreateddateFilter != null, e => e.createddate <= input.MaxcreateddateFilter)
                    .WhereIf(input.disable_noFilter.HasValue && input.disable_noFilter > -1, e => (input.disable_noFilter == 1 && e.disable_no) || (input.disable_noFilter == 0 && !e.disable_no))
                    .WhereIf(input.Minvalidation1Filter != null, e => e.validation1 >= input.Minvalidation1Filter)
                    .WhereIf(input.Maxvalidation1Filter != null, e => e.validation1 <= input.Maxvalidation1Filter)
                    .WhereIf(input.Minvalidation2Filter != null, e => e.validation2 >= input.Minvalidation2Filter)
                    .WhereIf(input.Maxvalidation2Filter != null, e => e.validation2 <= input.Maxvalidation2Filter)
                    .WhereIf(input.Minvalidation3Filter != null, e => e.validation3 >= input.Minvalidation3Filter)
                    .WhereIf(input.Maxvalidation3Filter != null, e => e.validation3 <= input.Maxvalidation3Filter)
                    .WhereIf(input.Minvalidation4Filter != null, e => e.validation4 >= input.Minvalidation4Filter)
                    .WhereIf(input.Maxvalidation4Filter != null, e => e.validation4 <= input.Maxvalidation4Filter)
                    .WhereIf(!string.IsNullOrWhiteSpace(input.notes_preplasterFilter), e => e.notes_preplaster.Contains(input.notes_preplasterFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.notes_ext_framesFilter), e => e.notes_ext_frames.Contains(input.notes_ext_framesFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.notes_int_framesFilter), e => e.notes_int_frames.Contains(input.notes_int_framesFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.notes_SanitaryFilter), e => e.notes_Sanitary.Contains(input.notes_SanitaryFilter))
                    .WhereIf(!string.IsNullOrWhiteSpace(input.notes_part_skitingFilter), e => e.notes_part_skiting.Contains(input.notes_part_skitingFilter))
                    .WhereIf(input.MinqslimitFilter != null, e => e.qslimit >= input.MinqslimitFilter)
                    .WhereIf(input.MaxqslimitFilter != null, e => e.qslimit <= input.MaxqslimitFilter)
                    .WhereIf(input.Complete_OverideFilter.HasValue && input.Complete_OverideFilter > -1, e => (input.Complete_OverideFilter == 1 && e.Complete_Overide) || (input.Complete_OverideFilter == 0 && !e.Complete_Overide));

        var query = (from o in filteredSite
                     select new GetSiteForViewDto()
                     {
                         Site = new SiteDto
                         {
                            // id = o.id,
                             customerid = o.customerid,
                             company = o.company,
                             site_name = o.site_name,
                             site_address_1 = o.site_address_1,
                             site_address_2 = o.site_address_2,
                             site_address_3 = o.site_address_3,
                             site_address_4 = o.site_address_4,
                             site_address_5 = o.site_address_5,
                             site_status = o.site_status,
                             purchase_order = o.purchase_order,
                             payment_terms = o.payment_terms,
                             notes_site = o.notes_site,
                             notes_internal = o.notes_internal,
                             calloff_notice = o.calloff_notice,
                             deleted = o.deleted,
                             date_start = o.date_start,
                             date_complete = o.date_complete,
                             status = o.status,
                             complete = o.complete,
                             createdby = o.createdby,
                             createddate = o.createddate,
                             disable_no = o.disable_no,
                             validation1 = o.validation1,
                             validation2 = o.validation2,
                             validation3 = o.validation3,
                             validation4 = o.validation4,
                             notes_preplaster = o.notes_preplaster,
                             notes_ext_frames = o.notes_ext_frames,
                             notes_int_frames = o.notes_int_frames,
                             notes_Sanitary = o.notes_Sanitary,
                             notes_part_skiting = o.notes_part_skiting,
                             qslimit = o.qslimit,
                             Complete_Overide = o.Complete_Overide,
                             Id = o.Id
                         }
                     });

        var siteListDtos = await query.ToListAsync();

        return _siteExcelExporter.ExportToFile(siteListDtos, input.SelectedColumns);
    }

    public async Task<List<string>> GetSiteExcelColumnsToExcel()
    {
        return await Task.FromResult(EntityExportHelper.GetEntityColumnNames<SiteDto>());
    }
    public virtual async Task<PagedResultDto<GetSiteForViewDto>> GetSiteById(string customerid)
    {
        var CustomerId = int.Parse(customerid);
        var filteredSite = _siteRepository
            .GetAll().Where(x => x.customerid == CustomerId);



        var pagedAndFilteredSite = filteredSite;


        var site =
            from o in pagedAndFilteredSite
            select new
            {
                o.Id,
                o.customerid,
                o.company,
                o.site_name,
                o.site_address_1,
                o.site_address_2,
                o.site_address_3,
                o.site_address_4,
                o.site_address_5,
                o.site_status,
                o.purchase_order,
                o.payment_terms,
                o.notes_site,
                o.notes_internal,
                o.calloff_notice,
                o.deleted,
                o.date_start,
                o.date_complete,
                o.status,
                o.complete,
                o.createdby,
                o.createddate,
                o.disable_no,
                o.validation1,
                o.validation2,
                o.validation3,
                o.validation4,
                o.notes_preplaster,
                o.notes_ext_frames,
                o.notes_int_frames,
                o.notes_Sanitary,
                o.notes_part_skiting,
                o.qslimit,
                o.Complete_Overide,
                
            };

        var totalCount = await filteredSite.CountAsync();

        var dbList = await site.ToListAsync();
        var results = new List<GetSiteForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetSiteForViewDto()
            {
                Site = new SiteDto
                {
                    Id = o.Id,
                    customerid = o.customerid,
                    company = o.company,
                    site_name = o.site_name,
                    site_address_1 = o.site_address_1,
                    site_address_2 = o.site_address_2,
                    site_address_3 = o.site_address_3,
                    site_address_4 = o.site_address_4,
                    site_address_5 = o.site_address_5,
                    site_status = o.site_status,
                    purchase_order = o.purchase_order,
                    payment_terms = o.payment_terms,
                    notes_site = o.notes_site,
                    notes_internal = o.notes_internal,
                    calloff_notice = o.calloff_notice,
                    deleted = o.deleted,
                    date_start = o.date_start,
                    date_complete = o.date_complete,
                    status = o.status,
                    complete = o.complete,
                    createdby = o.createdby,
                    createddate = o.createddate,
                    createdddateformated = o.createddate.ToString("dd/MM/yyyy"),
                    disable_no = o.disable_no,
                    validation1 = o.validation1,
                    validation2 = o.validation2,
                    validation3 = o.validation3,
                    validation4 = o.validation4,
                    notes_preplaster = o.notes_preplaster,
                    notes_ext_frames = o.notes_ext_frames,
                    notes_int_frames = o.notes_int_frames,
                    notes_Sanitary = o.notes_Sanitary,
                    notes_part_skiting = o.notes_part_skiting,
                    qslimit = o.qslimit,
                    Complete_Overide = o.Complete_Overide,
                    //Id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetSiteForViewDto>(totalCount, results);
    }
    public async Task<int> SaveNewSite(SiteDto input)
    {
        try
        {
            if (string.IsNullOrEmpty(input.site_name))
            {
                throw new UserFriendlyException("Site name is required.");
            }

            if (string.IsNullOrEmpty(input.site_address_1))
            {
                throw new UserFriendlyException("Site address is required.");
            }
            if (input.date_start == null || input.date_start < new DateTime(1900, 1, 1))
            {
                throw new ArgumentException("Invalid Start Date. It must be after 01-01-1900.");
            }

            // Validate date_complete
            if (input.date_complete == null || input.date_complete < new DateTime(1900, 1, 1))
            {
                throw new ArgumentException("Invalid Completion Date. It must be after 01-01-1900.");
            }

            // Ensure date_complete is after date_start
            if (input.date_start != null && input.date_complete != null && input.date_complete < input.date_start)
            {
                throw new ArgumentException("Completion Date cannot be earlier than Start Date.");
            }

            // Create a new Site entity
            var site = new Site
            {
                customerid = input.customerid,
                company=input.company,
                site_name = input.site_name,
                site_address_1 = input.site_address_1,
                site_address_2 = input.site_address_2,
                site_address_3 = input.site_address_3,
                site_address_4 = input.site_address_4,
                site_address_5 = input.site_address_5,
                site_status = input.site_status,
                purchase_order = input.purchase_order,
                payment_terms = input.payment_terms,
                notes_site = input.notes_site,
                notes_internal = input.notes_internal,
                calloff_notice = input.calloff_notice,
                deleted = false, // Default to false on new entries
                //date_start = input.date_start,
                date_start = ValidateDate(input.date_start),
                date_complete = ValidateDate(input.date_complete),
                //date_complete = input.date_complete,
                status = input.status,
                complete = input.complete,
                createdby = input.createdby,
                createddate = DateTime.UtcNow, // Set current date/time
                disable_no = input.disable_no,
                validation1 = input.validation1,
                validation2 = input.validation2,
                validation3 = input.validation3,
                validation4 = input.validation4,
                notes_preplaster = input.notes_preplaster,
                notes_ext_frames = input.notes_ext_frames,
                notes_int_frames = input.notes_int_frames,
                notes_Sanitary = input.notes_Sanitary,
                notes_part_skiting = input.notes_part_skiting,
                qslimit = input.qslimit,
                TenantId=1

            };

            // Insert the new site into the repository
            var insertedSite = await _siteRepository.InsertAsync(site);

            // Save changes to the database
            await CurrentUnitOfWork.SaveChangesAsync();

            return insertedSite.Id; // Return the new site ID
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error saving new site", ex);
            throw new UserFriendlyException("An error occurred while saving the site. Please try again.");
        }
    }

    [HttpPut]
    public async Task UpdatePlotServiceCallOffs([FromQuery(Name = "plotserviceId")] List<string> plotserviceIds, [FromQuery] string CallOffRef)
    {
        try
        {
            if (plotserviceIds == null || !plotserviceIds.Any())
            {
                throw new UserFriendlyException("At least one Call Off ID is required.");
            }

            if (string.IsNullOrWhiteSpace(CallOffRef) || !int.TryParse(CallOffRef, out int callOffRefInt))
            {
                throw new UserFriendlyException("Valid Call Off Reference is required.");
            }

            // Convert string IDs to integers
            List<int> intPlotServiceIds = plotserviceIds.Select(id => Convert.ToInt32(id)).ToList();

            // Retrieve all matching plot service entries
            var plotServices = await _plotServiceRepository.GetAll()
                .Where(s => intPlotServiceIds.Contains(s.Id) && !s.deleted)
                .ToListAsync();

            if (!plotServices.Any())
            {
                throw new UserFriendlyException("No valid Plot Services found.");
            }

            foreach (var plotService in plotServices)
            {
                plotService.callref = callOffRefInt;
                plotService.status = 4;
                await _plotServiceRepository.UpdateAsync(plotService);
            }

            await CurrentUnitOfWork.SaveChangesAsync();

            //return (new { message = "Plot Services updated successfully." });
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating Plot Services", ex);
            throw new UserFriendlyException("An error occurred while updating Plot Services.");
        }
    }

    [HttpPut]
    public async Task UpdatePlotServiceCallOff([FromQuery] string plotserviceId, [FromQuery] string CallOffRef)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(plotserviceId))
            {
                throw new UserFriendlyException("Call Off ID is required.");
            }
            int IntPlServiceId = Convert.ToInt32(plotserviceId);
            var plotService = await _plotServiceRepository.GetAll()
                .Where(s => s.Id == IntPlServiceId && !s.deleted)
                .FirstOrDefaultAsync();

            if (plotService == null)
            {
                throw new UserFriendlyException("Plot Service not found.");
            }
            plotService.callref = Convert.ToInt32(CallOffRef);
            plotService.status = 4;
            await _plotServiceRepository.UpdateAsync(plotService);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (UserFriendlyException)
        {
            throw; 
        }
    }

       
    [HttpPut]
    public async Task UpdateCallOffForPlot(
      [FromQuery] string callOffId,
      [FromQuery] string targetCell,
      [FromQuery] string plotId,
      [FromQuery] string columnName)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(callOffId))
            {
                throw new UserFriendlyException("Call Off ID is required.");
            }

            if (string.IsNullOrWhiteSpace(plotId))
            {
                throw new UserFriendlyException("Plot ID is required.");
            }

            if (string.IsNullOrWhiteSpace(columnName))
            {
                throw new UserFriendlyException("Column Name is required.");
            }

            if (!int.TryParse(plotId, out int intPlotId))
            {
                throw new UserFriendlyException($"Invalid Plot ID: '{plotId}' is not a valid number.");
            }

            var parts = callOffId.Split(';');
            if (parts.Length < 2)
            {
                throw new UserFriendlyException("Invalid Call Off ID format. Expected format: 'status;callOff;...'.");
            }

            if (!int.TryParse(parts[0], out int status))
            {
                throw new UserFriendlyException($"Invalid Status: '{parts[0]}' is not a valid number.");
            }

            if (!int.TryParse(parts[1], out int PserviceId))
            {
                throw new UserFriendlyException($"Invalid Cell ID: '{parts[1]}' is not a valid Id.");
            }
            if (!int.TryParse(parts[2], out int callOff))
            {
                throw new UserFriendlyException($"Invalid Call Off: '{parts[2]}' is not a valid number.");
            }
            var sourcePlotService = await _plotServiceRepository.GetAll()
                .Where(s => s.Id== PserviceId && s.callref == callOff && s.status == status && !s.deleted)
                .FirstOrDefaultAsync();

            if (sourcePlotService == null)
            {
                throw new UserFriendlyException("Source Plot Service not found for the provided Call Off and Status.");
            }
            var Targetparts = targetCell.Split(';');
            if (Targetparts.Length < 2)
            {
                throw new UserFriendlyException("Invalid Call Off ID format. Expected format: 'Target parts;...'.");
            }
            if (!int.TryParse(Targetparts[1], out int TargetCellId))
            {
                throw new UserFriendlyException($"Invalid Cell ID: '{Targetparts[1]}' is not a valid Id.");
            }
            var normalizedColumnName = columnName.Replace(" ", "").Replace("-", "").ToLower();


            var plotService = await _plotServiceRepository.GetAll()
                .Where(s => s.Id == TargetCellId && !s.deleted)
                .FirstOrDefaultAsync(s =>
                    s.service_name.Replace(" ", "").Replace("-", "").ToLower() == normalizedColumnName
                );

            if (plotService == null)
            {
                throw new UserFriendlyException($"No Plot Service found for Plot ID '{plotId}' and Column '{columnName}'.");
            }

            plotService.callref = sourcePlotService.callref;
            plotService.status = sourcePlotService.status;
            plotService.assigned = sourcePlotService.assigned;
            plotService.assignedid = sourcePlotService.assignedid;
            plotService.scheduled = sourcePlotService.scheduled;

            await _plotServiceRepository.UpdateAsync(plotService);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating Call Off for Plot", ex);
            throw new UserFriendlyException("An error occurred while updating the Call Off. Please try again.");
        }
    }


    [HttpPut]
    public async Task UpdateSiteCustomerByID([FromQuery] string siteId, [FromQuery] string customerId)
    {
        try
        {
            int inSiteId = Convert.ToInt32(siteId);
            int inCustomerId = Convert.ToInt32(customerId);

            var site = await _siteRepository.GetAll()
                .Where(s => s.Id == inSiteId)
                .FirstOrDefaultAsync();

            if (site == null)
            {
                //return NotFound(new { message = "Site not found." });
            }

            site.customerid = inCustomerId;
            await CurrentUnitOfWork.SaveChangesAsync();

        }
        catch (UserFriendlyException ex)
        {
            //return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating site", ex);
        }
    }


    [HttpPost]
    public async Task UpdateSite(SiteDto input)
    {
        try
        {
            if (input.Id <= 0)
            {
                throw new UserFriendlyException("Invalid Site ID.");
            }

            if (string.IsNullOrEmpty(input.site_name))
            {
                throw new UserFriendlyException("Site name is required.");
            }

            if (string.IsNullOrEmpty(input.site_address_1))
            {
                throw new UserFriendlyException("Site address is required.");
            }
            var site = await _siteRepository.GetAll().Where(s => s.Id == input.Id).FirstOrDefaultAsync();

            if (site == null)
            {
                throw new UserFriendlyException("Site not found.");
            }

            site.customerid = input.customerid;
            site.company = input.company;
            site.site_name = input.site_name;
            site.site_address_1 = input.site_address_1;
            site.site_address_2 = input.site_address_2;
            site.site_address_3 = input.site_address_3;
            site.site_address_4 = input.site_address_4;
            site.site_address_5 = input.site_address_5;
            site.site_status = input.site_status;
            site.purchase_order = input.purchase_order;
            site.payment_terms = input.payment_terms;
            site.notes_site = input.notes_site;
            site.notes_internal = input.notes_internal;
            site.calloff_notice = input.calloff_notice;
            site.date_start = input.date_start;
            site.date_complete = input.date_complete;
            site.status = input.status;
            site.complete = input.complete;
            site.disable_no = input.disable_no;
            site.validation1 = input.validation1;
            site.validation2 = input.validation2;
            site.validation3 = input.validation3;
            site.validation4 = input.validation4;
            site.notes_preplaster = input.notes_preplaster;
            site.notes_ext_frames = input.notes_ext_frames;
            site.notes_int_frames = input.notes_int_frames;
            site.notes_Sanitary = input.notes_Sanitary;
            site.notes_part_skiting = input.notes_part_skiting;
            site.qslimit = input.qslimit;
            await CurrentUnitOfWork.SaveChangesAsync();

        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating site", ex);
            throw new UserFriendlyException("An error occurred while updating the site. Please try again.");
        }
    }
  
    public virtual async Task<List<GetSiteForViewDto>> GetSiteDetailsByCustomerIdAsync(string customerId)
    {
        if (!int.TryParse(customerId, out int parsedCustomerId))
        {
            throw new ArgumentException("Invalid Customer ID");
        }

        var siteDetails = await (from site in _siteRepository.GetAll().AsNoTracking()
                                 join customer in _customerRepository.GetAll().AsNoTracking()
                                     on site.customerid equals customer.Id
                                 where site.customerid == parsedCustomerId
                                 select new
                                 {
                                     site,
                                     CustomerCompany = customer.company,  // Get the company name from the customer
                                     CalloffData = _plotServiceRepository.GetAll()
                                         .Where(ps => ps.siteid == site.Id && !ps.deleted && ps.plotid > 0)
                                         .GroupBy(ps => ps.siteid)
                                         .Select(g => new
                                         {
                                             CalloffTotal = g.Count(),
                                             CalloffScheduled = g.Count(x => x.status > 5)
                                         })
                                         .FirstOrDefault()
                                 })
                              .OrderBy(x => x.site.site_name)
                              .ToListAsync();

        var result = siteDetails.Select(x => new GetSiteForViewDto
        {
            Site = new SiteDto
            {
                Id = x.site.Id,
                site_name = x.site.site_name?.Trim(),
                site_address_1 = x.site.site_address_1?.Trim(),
                site_address_2 = x.site.site_address_2?.Trim(),
                site_address_3 = x.site.site_address_3?.Trim(),
                site_address_4 = x.site.site_address_4?.Trim(),
                site_address_5 = x.site.site_address_5?.Trim(),
                createddate = x.site.createddate,
                createdddateformated = x.site.createddate.ToString("dd/MM/yyyy"),
                company = x.CustomerCompany?.Trim(),
                customerid = x.site.customerid,
                site_status = x.site.status,
                complete = x.site.complete,
                deleted = x.site.deleted,
                Complete_Overide = x.site.Complete_Overide,
                CalloffTotal = x.CalloffData?.CalloffTotal ?? 0,
                CalloffScheduled = x.CalloffData?.CalloffScheduled ?? 0,
                Scheduled = (x.CalloffData != null && x.CalloffData.CalloffTotal > 0)
                    ? Math.Round(((double)x.CalloffData.CalloffScheduled / x.CalloffData.CalloffTotal) * 100, 2)
                    : 0
            }
        }).ToList();

        return result;
    }
    public virtual async Task<PagedSiteResultDto<GetSiteForViewDto>> GetSiteDetailsByCustomerIdPagedAsync(
       string customerId, string strpageNumber = "1", string strpageSize = "10")
    {
        if (!int.TryParse(customerId, out int parsedCustomerId))
        {
            throw new ArgumentException("Invalid Customer ID");
        }
        if (!int.TryParse(strpageNumber, out int pageNumber))
        {
            throw new ArgumentException("Invalid pageNumber");
        }
        if (!int.TryParse(strpageSize, out int pageSize))
        {
            throw new ArgumentException("Invalid pageSize ");
        }

        // Get total count for pagination, EXCLUDING deleted sites
        var totalCount = await _siteRepository.GetAll()
            .CountAsync(s => s.customerid == parsedCustomerId && !s.deleted);

        var siteDetails = await (
            from site in _siteRepository.GetAll().AsNoTracking()
            join customer in _customerRepository.GetAll().AsNoTracking()
                on site.customerid equals customer.Id
            // Add condition to exclude deleted sites
            where site.customerid == parsedCustomerId && !site.deleted
            select new
            {
                site,
                CustomerCompany = customer.company,
                CalloffData = _plotServiceRepository.GetAll()
                    .Where(ps => ps.siteid == site.Id && !ps.deleted && ps.plotid > 0)
                    .GroupBy(ps => ps.siteid)
                    .Select(g => new
                    {
                        CalloffTotal = g.Count(),
                        CalloffScheduled = g.Count(x => x.status > 5)
                    })
                    .FirstOrDefault()
            })
            .OrderBy(x => x.site.site_name)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var result = siteDetails.Select(x => new GetSiteForViewDto
        {
            Site = new SiteDto
            {
                Id = x.site.Id,
                site_name = x.site.site_name?.Trim(),
                site_address_1 = x.site.site_address_1?.Trim(),
                site_address_2 = x.site.site_address_2?.Trim(),
                site_address_3 = x.site.site_address_3?.Trim(),
                site_address_4 = x.site.site_address_4?.Trim(),
                site_address_5 = x.site.site_address_5?.Trim(),
                createddate = x.site.createddate,
                createdddateformated = x.site.createddate.ToString("dd/MM/yyyy"),
                company = x.CustomerCompany?.Trim(),
                customerid = x.site.customerid,
                site_status = x.site.status,
                complete = x.site.complete,
                deleted = x.site.deleted,  // This will be false anyway in our filtered set
                Complete_Overide = x.site.Complete_Overide,
                CalloffTotal = x.CalloffData?.CalloffTotal ?? 0,
                CalloffScheduled = x.CalloffData?.CalloffScheduled ?? 0,
                Scheduled = (x.CalloffData != null && x.CalloffData.CalloffTotal > 0)
                    ? Math.Round(((double)x.CalloffData.CalloffScheduled / x.CalloffData.CalloffTotal) * 100, 2)
                    : 0
            }
        }).ToList();

        return new PagedSiteResultDto<GetSiteForViewDto>
        {
            TotalCount = totalCount,
            Items = result
        };
    }

    [HttpPost]
    public async Task DeleteSite(string siteId)
    {
        try
        {
            int intSiteId = Convert.ToInt32(siteId);

            var site = await _siteRepository.FirstOrDefaultAsync(p => p.Id == intSiteId);
            if (site == null)
            {
                throw new UserFriendlyException($"site with ID {siteId} does not exist.");
            }
            site.deleted = true;
            await _siteRepository.UpdateAsync(site);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            Logger.Error($"Error performing soft delete for site Id {siteId}", ex);
            throw new UserFriendlyException("An error occurred while trying to delete the site. Please try again.");
        }
    }

    private DateTime ValidateDate(DateTime? date)
    {
        return date.HasValue && date.Value > new DateTime(1900, 1, 1)
            ? date.Value // Return valid date
            : new DateTime(1900, 1, 1); // Default to minimum date
    }



    public virtual async Task<GetSiteForViewDto> GetSiteForView(int id)
    {
        var site = await _siteRepository.GetAsync(id);

        var output = new GetSiteForViewDto { Site = ObjectMapper.Map<SiteDto>(site) };

        return output;
    }
}