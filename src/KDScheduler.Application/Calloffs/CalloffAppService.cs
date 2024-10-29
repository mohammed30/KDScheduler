using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using KDScheduler.Authorization;
using KDScheduler.Calloffs.Dtos;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Calloffs;

[AbpAuthorize(AppPermissions.Pages_Calloff)]
public class CalloffAppService : KDSchedulerAppServiceBase, ICalloffAppService
{
    private readonly IRepository<Calloff> _calloffRepository;

    public CalloffAppService(IRepository<Calloff> calloffRepository)
    {
        _calloffRepository = calloffRepository;
    }

    public virtual async Task<PagedResultDto<GetCalloffForViewDto>> GetAll(GetAllCalloffInput input)
    {
        var filteredCalloff = _calloffRepository
            .GetAll()
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    false
                    || e.plot_description.Contains(input.Filter)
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
            .WhereIf(
                input.Minindex_staff_numberFilter != null,
                e => e.index_staff_number >= input.Minindex_staff_numberFilter
            )
            .WhereIf(
                input.Maxindex_staff_numberFilter != null,
                e => e.index_staff_number <= input.Maxindex_staff_numberFilter
            )
            .WhereIf(
                input.Minindex_days_qtyFilter != null,
                e => e.index_days_qty >= input.Minindex_days_qtyFilter
            )
            .WhereIf(
                input.Maxindex_days_qtyFilter != null,
                e => e.index_days_qty <= input.Maxindex_days_qtyFilter
            )
            .WhereIf(
                input.Minindex_days_numberFilter != null,
                e => e.index_days_number >= input.Minindex_days_numberFilter
            )
            .WhereIf(
                input.Maxindex_days_numberFilter != null,
                e => e.index_days_number <= input.Maxindex_days_numberFilter
            )
            .WhereIf(
                input.MinnotespriceFilter != null,
                e => e.notesprice >= input.MinnotespriceFilter
            )
            .WhereIf(
                input.MaxnotespriceFilter != null,
                e => e.notesprice <= input.MaxnotespriceFilter
            )
            .WhereIf(
                input.MintotalpriceFilter != null,
                e => e.totalprice >= input.MintotalpriceFilter
            )
            .WhereIf(
                input.MaxtotalpriceFilter != null,
                e => e.totalprice <= input.MaxtotalpriceFilter
            )
            .WhereIf(
                input.next_availableFilter.HasValue && input.next_availableFilter > -1,
                e =>
                    (input.next_availableFilter == 1 && e.next_available)
                    || (input.next_availableFilter == 0 && !e.next_available)
            )
            .WhereIf(
                input.hide_site_notesFilter.HasValue && input.hide_site_notesFilter > -1,
                e =>
                    (input.hide_site_notesFilter == 1 && e.hide_site_notes)
                    || (input.hide_site_notesFilter == 0 && !e.hide_site_notes)
            )
            .WhereIf(
                input.hide_spec_notesFilter.HasValue && input.hide_spec_notesFilter > -1,
                e =>
                    (input.hide_spec_notesFilter == 1 && e.hide_spec_notes)
                    || (input.hide_spec_notesFilter == 0 && !e.hide_spec_notes)
            )
            .WhereIf(
                input.reminderFilter.HasValue && input.reminderFilter > -1,
                e =>
                    (input.reminderFilter == 1 && e.reminder)
                    || (input.reminderFilter == 0 && !e.reminder)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Reminder_NotesFilter),
                e => e.Reminder_Notes.Contains(input.Reminder_NotesFilter)
            )
            .WhereIf(
                input.Reminder_RepeatFilter.HasValue && input.Reminder_RepeatFilter > -1,
                e =>
                    (input.Reminder_RepeatFilter == 1 && e.Reminder_Repeat)
                    || (input.Reminder_RepeatFilter == 0 && !e.Reminder_Repeat)
            )
            .WhereIf(
                input.Mindate_createdFilter != null,
                e => e.date_created >= input.Mindate_createdFilter
            )
            .WhereIf(
                input.Maxdate_createdFilter != null,
                e => e.date_created <= input.Maxdate_createdFilter
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.requested_byFilter),
                e => e.requested_by.Contains(input.requested_byFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.created_byFilter),
                e => e.created_by.Contains(input.created_byFilter)
            )
            .WhereIf(
                input.Minnote_countFilter != null,
                e => e.note_count >= input.Minnote_countFilter
            )
            .WhereIf(
                input.Maxnote_countFilter != null,
                e => e.note_count <= input.Maxnote_countFilter
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.coloursFilter),
                e => e.colours.Contains(input.coloursFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.job_notesFilter),
                e => e.job_notes.Contains(input.job_notesFilter)
            )
            .WhereIf(
                input.AMFilter.HasValue && input.AMFilter > -1,
                e => (input.AMFilter == 1 && e.AM) || (input.AMFilter == 0 && !e.AM)
            )
            .WhereIf(
                input.Minftc_staffidFilter != null,
                e => e.ftc_staffid >= input.Minftc_staffidFilter
            )
            .WhereIf(
                input.Maxftc_staffidFilter != null,
                e => e.ftc_staffid <= input.Maxftc_staffidFilter
            )
            .WhereIf(
                input.Minftc_durationFilter != null,
                e => e.ftc_duration >= input.Minftc_durationFilter
            )
            .WhereIf(
                input.Maxftc_durationFilter != null,
                e => e.ftc_duration <= input.Maxftc_durationFilter
            )
            .WhereIf(
                input.Minftc_start_timeFilter != null,
                e => e.ftc_start_time >= input.Minftc_start_timeFilter
            )
            .WhereIf(
                input.Maxftc_start_timeFilter != null,
                e => e.ftc_start_time <= input.Maxftc_start_timeFilter
            )
            .WhereIf(
                input.Minftc_datescheduledFilter != null,
                e => e.ftc_datescheduled >= input.Minftc_datescheduledFilter
            )
            .WhereIf(
                input.Maxftc_datescheduledFilter != null,
                e => e.ftc_datescheduled <= input.Maxftc_datescheduledFilter
            )
            .WhereIf(
                input.Minftc_statusFilter != null,
                e => e.ftc_status >= input.Minftc_statusFilter
            )
            .WhereIf(
                input.Maxftc_statusFilter != null,
                e => e.ftc_status <= input.Maxftc_statusFilter
            );

        var pagedAndFilteredCalloff = filteredCalloff
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var calloff =
            from o in pagedAndFilteredCalloff
            select new
            {
                o.Id,
                o.plot_description,
                o.staff,
                o.staffid,
                o.datescheduled,
                o.datecomplete,
                o.status,
                o.siteid,
                o.service_description,
                o.slot,
                o.datescheduledend,
                o.duration,
                o.start_time,
                o.sitetext,
                o.callref,
                o.deleted,
                o.notes,
                o.typeid,
                o.index_staff_qty,
                o.index_staff_number,
                o.index_days_qty,
                o.index_days_number,
                o.notesprice,
                o.totalprice,
                o.next_available,
                o.hide_site_notes,
                o.hide_spec_notes,
                o.reminder,
                o.Reminder_Notes,
                o.Reminder_Repeat,
                o.date_created,
                o.requested_by,
                o.created_by,
                o.note_count,
                o.colours,
                o.job_notes,
                o.AM,
                o.ftc_staffid,
                o.ftc_duration,
                o.ftc_start_time,
                o.ftc_datescheduled,
                o.ftc_status,
            };

        var totalCount = await filteredCalloff.CountAsync();

        var dbList = await calloff.ToListAsync();
        var results = new List<GetCalloffForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetCalloffForViewDto()
            {
                Calloff = new CalloffDto
                {
                    id = o.Id,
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
                    Id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCalloffForViewDto>(totalCount, results);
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

        if (AbpSession.TenantId != null)
        {
            calloff.TenantId = (int)AbpSession.TenantId;
        }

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
}
