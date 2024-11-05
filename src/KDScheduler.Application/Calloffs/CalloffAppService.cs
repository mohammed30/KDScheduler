using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using KDScheduler.Authorization;
using KDScheduler.Calloffs;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.CallOffs.Dtos;
using KDScheduler.VCallOff;
using KDScheduler.VScheduleCustomer;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.CallOffs;

[AbpAuthorize(AppPermissions.Pages_Calloff)]
public class CallOffAppService : KDSchedulerAppServiceBase, ICallOffAppService
{
    private readonly IRepository<CallOff> _callOffRepository;
    private readonly IRepository<VCalloff> _VCallOffRepository;
    private readonly IRepository<VscheduleCustomer> _VScheduleCustomerRepository;

    public CallOffAppService(
        IRepository<CallOff> callOffRepository,
        IRepository<VCalloff> vCallOffRepository,
        IRepository<VscheduleCustomer> vScheduleCustomerRepository
    )
    {
        _callOffRepository = callOffRepository;
        _VCallOffRepository = vCallOffRepository;
        _VScheduleCustomerRepository = vScheduleCustomerRepository;
    }

    public virtual async Task<PagedResultDto<GetCalloffForViewDto>> GetAll(GetAllCalloffInput input)
    {
        var filteredCalloff = ApplyFilters(_callOffRepository.GetAll(), input);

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

    private IQueryable<CallOff> ApplyFilters(IQueryable<CallOff> query, GetAllCalloffInput input)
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
    public virtual async Task<GetCalloffForEditOutput> GetCallOffForEdit(EntityDto input)
    {
        var calloff = await _callOffRepository.FirstOrDefaultAsync(input.Id);

        if (calloff is not null)
        {
            var output = new GetCalloffForEditOutput
            {
                Calloff = ObjectMapper.Map<CreateOrEditCalloffDto>(calloff),
            };

            return output;
        }

        return null;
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
        var calloff = ObjectMapper.Map<CallOff>(input);

        //if (AbpSession.TenantId != null)
        //{
        //    calloff.TenantId = (int)AbpSession.TenantId;
        //}

        await _callOffRepository.InsertAsync(calloff);
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Edit)]
    protected virtual async Task Update(CreateOrEditCalloffDto input)
    {
        var calloff = await _callOffRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, calloff);
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        //await _callOffRepository.DeleteAsync(input.Id);
        var calloff = await _callOffRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, calloff);
    }

    //------------------------------------- new Queries -------------------------------------


    public async Task<List<VCalloffDto>> GetOutstandingCallOffs()
    {
        var query = await _VCallOffRepository
            .GetAll()
            .AsNoTracking()
            .Where(vCallOff => vCallOff.Status == 4 && vCallOff.Deleted == 0)
            .Select(vCallOff => new VCalloffDto
            {
                Id = vCallOff.Id,
                Notes = vCallOff.Notes,
                SiteId = vCallOff.SiteId,
                Status = vCallOff.Status,
                TypeId = vCallOff.TypeId,
                AM = vCallOff.AM ?? false,
                CallRef = vCallOff.CallRef,
                SiteText = vCallOff.SiteText.Trim(),
                CreatedBy = vCallOff.CreatedBy.Trim(),
                DateScheduled = vCallOff.DateScheduled.AddHours(9),
                PlotDescription = vCallOff.PlotDescription.Trim(),
                ServiceDescription = vCallOff.ServiceDescription.Trim(),
                CallDesc = vCallOff.CallRef + "-" + vCallOff.SiteText.Trim(),
                EndDate = vCallOff
                    .DateScheduled.AddHours(9)
                    .AddMinutes(vCallOff.StartTime)
                    .AddMinutes(vCallOff.Duration / 100.0 * 480),
            })
            .ToListAsync();

        return query;
    }

    public async Task<List<VCalloffDto>> GetCancellationCallOffs()
    {
        var query = await _callOffRepository
            .GetAll()
            .Where(callOff =>
                callOff.deleted == 0
                && callOff.status < 7
                && callOff.next_available == true
                && callOff.TenantId == AbpSession.TenantId
                && (callOff.status > 3 || callOff.ftc_status == 0)
            )
            .OrderBy(x => x.callref)
            .Select(callOff => new VCalloffDto
            {
                Id = callOff.Id,
                AM = callOff.AM,
                Notes = callOff.notes,
                Status = callOff.status,
                TypeId = callOff.typeid,
                SiteId = callOff.siteid,
                CallRef = callOff.callref,
                SiteText = callOff.sitetext.Trim(),
                CreatedBy = callOff.created_by.Trim(),
                DateScheduled = callOff.datescheduled,
                PlotDescription = callOff.plot_description.Trim(),
                ServiceDescription = callOff.service_description.Trim(),
                CallDesc = callOff.callref + "-" + callOff.sitetext.Trim(),
            })
            .ToListAsync();

        return query;
    }

    public async Task<List<VscheduleCustomerDto>> GetTasksByDateRange(
        DateTime startDate,
        DateTime endDate
    )
    {
        var result = await _VScheduleCustomerRepository
            .GetAll()
            .AsNoTracking()
            .Where(v =>
                v.DateScheduled.HasValue
                && (v.DateScheduled.Value.AddMinutes(v.Duration + v.StartTime / 100) >= startDate)
                && v.DateScheduled <= endDate
            )
            .OrderBy(v => v.Company)
            .Select(task => new VscheduleCustomerDto
            {
                Company = task.Company,
                Duration = task.Duration,
                StartTime = task.StartTime,
                CustomerId = task.CustomerId,
                DateScheduled = task.DateScheduled,
            })
            .Distinct()
            .ToListAsync();

        return result;
    }

    public async Task<List<CalloffDto>> GetAllCalloffsByDateRange(
        DateTime startDate,
        DateTime endDate
    )
    {
        var result = await _callOffRepository
            .GetAll()
            .Where(c =>
                c.datescheduled.Date >= startDate.Date
                && c.datescheduled <= endDate
                && c.deleted == 0
                && c.status > 5
                && c.staffid > 0
            )
            .Select(calloff => new CalloffDto
            {
                Id = calloff.Id,
                AM = calloff.AM,
                status = calloff.status,
                staffid = calloff.staffid,
                callref = calloff.callref,
                sitetext = calloff.sitetext,
                duration = calloff.duration,
                plot_description = calloff.plot_description,
                StartDate = calloff.datescheduled.AddHours(9),
                EndDate = calloff
                    .datescheduled.AddHours(9)
                    .AddMinutes(calloff.start_time)
                    .AddMinutes(calloff.duration / 100.0 * 480),
            })
            .ToListAsync();

        return result;
    }
}
