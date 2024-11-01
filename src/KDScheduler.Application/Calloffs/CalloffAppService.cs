using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.EntityFrameworkCore;
using Abp.Linq.Extensions;
using KDScheduler.Authorization;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Calloffs;

[AbpAuthorize(AppPermissions.Pages_Calloff)]
public class CalloffAppService : KDSchedulerAppServiceBase, ICalloffAppService
{
    private readonly IRepository<Calloff> _calloffRepository;
    private readonly IDbContextProvider<KDSchedulerDbContext> _dbContextProvider;

    public CalloffAppService(
        IRepository<Calloff> calloffRepository,
        IDbContextProvider<KDSchedulerDbContext> dbContextProvider
    )
    {
        _calloffRepository = calloffRepository;
        _dbContextProvider = dbContextProvider;
    }

    public virtual async Task<PagedResultDto<GetCalloffForViewDto>> GetAll(GetAllCalloffInput input)
    {
        var filteredCalloff = ApplyFilters(_calloffRepository.GetAll(), input);

        var pagedAndFilteredCalloff = filteredCalloff
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var totalCount = await filteredCalloff?.CountAsync();
        var calloffList = await pagedAndFilteredCalloff.ToListAsync();

        var results = calloffList
            .Select(o => new GetCalloffForViewDto
            {
                Calloff = new CalloffDto
                {
                    Id = o.Id,
                    plot_description = o.plot_description,
                    staff = o.staff,
                    staffid = o.staffid,
                    datescheduled = o.datescheduled,
                    datecomplete = o.datecomplete,
                    status = o.status,
                    siteid = o.siteid,
                    service_description = o.service_description,
                    slot = o.slot,
                    datescheduledend = o.datescheduledend,
                    duration = o.duration,
                    start_time = o.start_time,
                    sitetext = o.sitetext,
                    callref = o.callref,
                    deleted = o.deleted,
                    notes = o.notes,
                    typeid = o.typeid,
                    index_staff_qty = o.index_staff_qty,
                    index_staff_number = o.index_staff_number,
                    index_days_qty = o.index_days_qty,
                    index_days_number = o.index_days_number,
                    notesprice = o.notesprice,
                    totalprice = o.totalprice,
                    next_available = o.next_available,
                    hide_site_notes = o.hide_site_notes,
                    hide_spec_notes = o.hide_spec_notes,
                    reminder = o.reminder,
                    Reminder_Notes = o.Reminder_Notes,
                    Reminder_Repeat = o.Reminder_Repeat,
                    date_created = o.date_created,
                    requested_by = o.requested_by,
                    created_by = o.created_by,
                    note_count = o.note_count,
                    colours = o.colours,
                    job_notes = o.job_notes,
                    AM = o.AM,
                    ftc_staffid = o.ftc_staffid,
                    ftc_duration = o.ftc_duration,
                    ftc_start_time = o.ftc_start_time,
                    ftc_datescheduled = o.ftc_datescheduled,
                    ftc_status = o.ftc_status,
                },
            })
            .ToList();

        return new PagedResultDto<GetCalloffForViewDto>(totalCount, results);
    }

    private IQueryable<Calloff> ApplyFilters(IQueryable<Calloff> query, GetAllCalloffInput input)
    {
        return query
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    e.plot_description.Contains(input.Filter)
                    || e.staff.Contains(input.Filter)
                    || e.service_description.Contains(input.Filter)
                    || e.sitetext.Contains(input.Filter)
                    || e.notes.Contains(input.Filter)
                    || e.Reminder_Notes.Contains(input.Filter)
                    || e.requested_by.Contains(input.Filter)
                    || e.created_by.Contains(input.Filter)
                    || e.colours.Contains(input.Filter)
                    || e.job_notes.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.plot_descriptionFilter),
                e => e.plot_description.Contains(input.plot_descriptionFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.staffFilter),
                e => e.staff.Contains(input.staffFilter)
            )
            .WhereIf(input.MinstaffidFilter != null, e => e.staffid >= input.MinstaffidFilter)
            .WhereIf(input.MaxstaffidFilter != null, e => e.staffid <= input.MaxstaffidFilter)
            .WhereIf(
                input.MindatescheduledFilter != null,
                e => e.datescheduled >= input.MindatescheduledFilter
            )
            .WhereIf(
                input.MaxdatescheduledFilter != null,
                e => e.datescheduled <= input.MaxdatescheduledFilter
            )
            .WhereIf(
                input.MindatecompleteFilter != null,
                e => e.datecomplete >= input.MindatecompleteFilter
            )
            .WhereIf(
                input.MaxdatecompleteFilter != null,
                e => e.datecomplete <= input.MaxdatecompleteFilter
            )
            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
            .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
            .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.service_descriptionFilter),
                e => e.service_description.Contains(input.service_descriptionFilter)
            )
            .WhereIf(input.MinslotFilter != null, e => e.slot >= input.MinslotFilter)
            .WhereIf(input.MaxslotFilter != null, e => e.slot <= input.MaxslotFilter)
            .WhereIf(
                input.MindatescheduledendFilter != null,
                e => e.datescheduledend >= input.MindatescheduledendFilter
            )
            .WhereIf(
                input.MaxdatescheduledendFilter != null,
                e => e.datescheduledend <= input.MaxdatescheduledendFilter
            )
            .WhereIf(input.MindurationFilter != null, e => e.duration >= input.MindurationFilter)
            .WhereIf(input.MaxdurationFilter != null, e => e.duration <= input.MaxdurationFilter)
            .WhereIf(
                input.Minstart_timeFilter != null,
                e => e.start_time >= input.Minstart_timeFilter
            )
            .WhereIf(
                input.Maxstart_timeFilter != null,
                e => e.start_time <= input.Maxstart_timeFilter
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.sitetextFilter),
                e => e.sitetext.Contains(input.sitetextFilter)
            )
            .WhereIf(input.MincallrefFilter != null, e => e.callref >= input.MincallrefFilter)
            .WhereIf(input.MaxcallrefFilter != null, e => e.callref <= input.MaxcallrefFilter)
            .WhereIf(input.MindeletedFilter != null, e => e.deleted >= input.MindeletedFilter)
            .WhereIf(input.MaxdeletedFilter != null, e => e.deleted <= input.MaxdeletedFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.notesFilter),
                e => e.notes.Contains(input.notesFilter)
            )
            .WhereIf(input.MintypeidFilter != null, e => e.typeid >= input.MintypeidFilter)
            .WhereIf(input.MaxtypeidFilter != null, e => e.typeid <= input.MaxtypeidFilter)
            .WhereIf(
                input.Minindex_staff_qtyFilter != null,
                e => e.index_staff_qty >= input.Minindex_staff_qtyFilter
            )
            .WhereIf(
                input.Maxindex_staff_qtyFilter != null,
                e => e.index_staff_qty <= input.Maxindex_staff_qtyFilter
            )
            // Add remaining filter conditions similarly
            .WhereIf(
                input.AMFilter.HasValue && input.AMFilter > -1,
                e => input.AMFilter == 1 ? e.AM : !e.AM
            );
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Edit)]
    public virtual async Task<GetCalloffForEditOutput> GetCalloffForEdit(EntityDto input)
    {
        var calloff = await _calloffRepository.FirstOrDefaultAsync(input.Id);

        var output = new GetCalloffForEditOutput
        {
            Calloff = ObjectMapper.Map<CreateOrEditCalloffDto>(calloff),
        };

        return output;
    }

    public virtual async Task CreateOrEdit(CreateOrEditCalloffDto input)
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

    [AbpAuthorize(AppPermissions.Pages_Calloff_Create)]
    protected virtual async Task Create(CreateOrEditCalloffDto input)
    {
        var calloff = ObjectMapper.Map<Calloff>(input);

        //if (AbpSession.TenantId != null)
        //{
        //    calloff.TenantId = (int)AbpSession.TenantId;
        //}

        await _calloffRepository.InsertAsync(calloff);
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Edit)]
    protected virtual async Task Update(CreateOrEditCalloffDto input)
    {
        var calloff = await _calloffRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, calloff);
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        await _calloffRepository.DeleteAsync(input.Id);
    }

    public async Task<PagedResultDto<VCalloffDto>> GetNextAvailableCalloffs()
    {
        try
        {
            using var context = await _dbContextProvider.GetDbContextAsync();
            var query = (
                from calloff in context.Calloff
                where
                    calloff.deleted == 0
                    && calloff.next_available == true
                    && calloff.ftc_status == 0
                    && calloff.status < 7
                    && calloff.next_available == true
                orderby calloff.callref
                select new VCalloffDto
                {
                    AM = calloff.AM,
                    TypeId = calloff.typeid,
                    CallDesc = calloff.callref + "-" + calloff.sitetext.Trim(),
                    CallRef = calloff.callref,
                    SiteId = calloff.siteid,
                    SiteText = calloff.sitetext,
                    Status = calloff.status,
                    Id = calloff.Id,
                    Notes = calloff.notes,
                    DateScheduled = calloff.datescheduled,
                    ServiceDescription = calloff.service_description,
                    CreatedBy = calloff.created_by,
                    PlotDescription = calloff.plot_description,
                }
            ).ToList();

            return new PagedResultDto<VCalloffDto>(query.Count, query);
        }
        catch (Exception ex)
        {
            throw;
        }
    }

    public IQueryable<VCalloffDto> GetFilteredCalloffs()
    {
        using var context = _dbContextProvider.GetDbContextAsync();

        var query =
            from vcalloff in GetCalloffs()
            where vcalloff.Status == 4 && vcalloff.Deleted == 0
            select new VCalloffDto
            {
                AM = vcalloff.AM,
                TypeId = vcalloff.TypeId,
                CallDesc = vcalloff.CallRef + "-" + vcalloff.SiteText.Trim(),
                CallRef = vcalloff.CallRef,
                SiteId = vcalloff.SiteId,
                SiteText = vcalloff.SiteText,
                Status = vcalloff.Status,
                Id = vcalloff.Id,
                Notes = vcalloff.Notes,
                DateScheduled = vcalloff.DateScheduled,
                ServiceDescription = vcalloff.ServiceDescription,
                CreatedBy = vcalloff.CreatedBy,
                PlotDescription = vcalloff.PlotDescription,
            };

        return query;
    }

    public IQueryable<VCalloffDto> GetCalloffs()
    {
        using var context = _dbContextProvider.GetDbContext();

        var query =
            from calloff in context.Calloff
            join site in context.Site on calloff.siteid equals site.Id into siteGroup
            from site in siteGroup.DefaultIfEmpty()
            where calloff.siteid == site.Id || calloff.siteid == -1
            select new VCalloffDto
            {
                Id = calloff.Id,
                PlotDescription = calloff.plot_description,
                Staff = calloff.staff,
                StaffId = calloff.staffid,
                DateScheduled = calloff.datescheduled,
                DateComplete = calloff.datecomplete,
                Status = calloff.status,
                SiteId = calloff.siteid,
                ServiceDescription = calloff.service_description,
                Slot = calloff.slot,
                Company = site.company,
                SiteName = site.site_name,
                Duration = calloff.duration,
                SiteText = calloff.sitetext,
                CallRef = calloff.callref,
                Deleted = calloff.deleted,
                TypeId = calloff.typeid,
                IndexStaffQty = calloff.index_staff_qty,
                IndexStaffNumber = calloff.index_staff_number,
                SiteAddress1 = site.site_address_1,
                SiteAddress2 = site.site_address_2,
                SiteAddress3 = site.site_address_3,
                SiteAddress4 = site.site_address_4,
                SiteAddress5 = site.site_address_5,
                NotesSite = site.notes_site,
                NotesInternal = site.notes_internal,
                Notes = calloff.notes,
                NotesPrice = calloff.notesprice,
                TotalPrice = calloff.totalprice,
                StartTime = calloff.start_time,
                NextAvailable = calloff.next_available,
                HideSiteNotes = calloff.hide_site_notes,
                HideSpecNotes = calloff.hide_spec_notes,
                DisableNo = site.disable_no,
                RequestedBy = calloff.requested_by,
                CreatedBy = calloff.created_by,
                JobNotes = calloff.job_notes,
                NotesPartSkiting = site.notes_part_skiting,
                NotesSanitary = site.notes_Sanitary,
                NotesIntFrames = site.notes_int_frames,
                NotesExtFrames = site.notes_ext_frames,
                NotesPreplaster = site.notes_preplaster,
                CustomerId = site.customerid,
                AM = calloff.AM,
            };
        return query;
    }
}
