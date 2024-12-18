using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using KDScheduler.Audits;
using KDScheduler.Authorization;
using KDScheduler.Calloffs;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.CallOffs.Dtos;
using KDScheduler.Staff_bankholidays;
using KDScheduler.Staff_holidays;
using KDScheduler.Staffs;
using KDScheduler.VCallOff;
using KDScheduler.VCallOffService;
using KDScheduler.VScheduleCustomer;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.CallOffs;

[AbpAuthorize(AppPermissions.Pages_Calloff)]
public class CallOffAppService : KDSchedulerAppServiceBase, ICallOffAppService
{
    private readonly IRepository<Audit> _auditRepository;
    private readonly IRepository<Staff> _staffRepository;
    private readonly IRepository<CallOff> _callOffRepository;
    private readonly IRepository<VCalloff> _VCallOffRepository;
    private readonly IRepository<VSiteNotes> _vsiteNotesRepository;
    private readonly IRepository<Staff_holiday> _Staff_holidayRepository;
    private readonly IRepository<VCalloffService> _vCallOffServiceRepository;
    private readonly IRepository<Staff_bankholiday> _staff_bankHolidayRepository;
    private readonly IRepository<VscheduleCustomer> _VScheduleCustomerRepository;
    private static ConcurrentDictionary<bool, List<CallOff>> _callOffCache = new();

    public CallOffAppService(
        IRepository<Staff> staffRepository,
        IRepository<Audit> auditRepository,
        IRepository<CallOff> callOffRepository,
        IRepository<VCalloff> vCallOffRepository,
        IRepository<VSiteNotes> vsiteNotesRepository,
        IRepository<Staff_holiday> staff_holidayRepository,
        IRepository<VCalloffService> vCallOffServiceRepository,
        IRepository<VscheduleCustomer> vScheduleCustomerRepository,
        IRepository<Staff_bankholiday> staff_bankHolidayRepository
    )
    {
        _staffRepository = staffRepository;
        _auditRepository = auditRepository;
        _callOffRepository = callOffRepository;
        _VCallOffRepository = vCallOffRepository;
        _vsiteNotesRepository = vsiteNotesRepository;
        _Staff_holidayRepository = staff_holidayRepository;
        _vCallOffServiceRepository = vCallOffServiceRepository;
        _VScheduleCustomerRepository = vScheduleCustomerRepository;
        _staff_bankHolidayRepository = staff_bankHolidayRepository;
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
        try
        {
            var callOff = ObjectMapper.Map<CallOff>(input);
            //var allStaff = await _staffRepository.GetAll().ToListAsync();
            //var lastCallRef = await _callOffRepository
            //    .GetAll()
            //    .OrderByDescending(x => x.callref)
            //    .Select(x => x.callref)
            //    .FirstOrDefaultAsync();

            //var createdByStaff = allStaff.FirstOrDefault(x => x.Id == AbpSession.UserId);
            //var createdByName = createdByStaff?.fullname?.Trim() ?? "admin";
            //var assignedStaff = allStaff.FirstOrDefault(x => x.Id == input.staffid);
            //var assignedStaffName = assignedStaff?.fullname?.Trim() ?? "unknown";

            //callOff.created_by = createdByName;
            //callOff.callref = lastCallRef + 1;
            //callOff.staffid = input.staffid;
            //callOff.staff = assignedStaffName;
            //callOff.status = input.status;
            //callOff.typeid = input.typeid;
            //callOff.datescheduled = input.datescheduled;
            //callOff.start_time = input.start_time;
            //callOff.duration = input.duration;
            //callOff.date_created = DateTime.Now;

            if (AbpSession.TenantId != null)
                callOff.TenantId = (int)AbpSession.TenantId;

            await _callOffRepository.InsertAsync(callOff);
        }
        catch (Exception ex)
        {
            throw;
        }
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
        var calloff = await _callOffRepository.FirstOrDefaultAsync(input.Id);
        if (calloff is not null)
        {
            calloff.status = 4;
            calloff.deleted = 1;
            ObjectMapper.Map(input, calloff);
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Create)]
    public async Task CreateNewCallOff(CalloffDto model)
    {
        var newCallOff = ObjectMapper.Map<CallOff>(model);
        var allStaff = await _staffRepository.GetAll().ToListAsync();
        var lastCallRef = await _callOffRepository
            .GetAll()
            .OrderByDescending(x => x.callref)
            .Select(x => x.callref)
            .FirstOrDefaultAsync();

        var createdByStaff = allStaff.FirstOrDefault(x => x.Id == AbpSession.UserId);
        var createdByName = createdByStaff?.fullname?.Trim() ?? "admin";
        var assignedStaff = allStaff.FirstOrDefault(x => x.Id == model.staffid);
        var assignedStaffName = assignedStaff?.fullname?.Trim() ?? "unknown";

        newCallOff = new CallOff
        {
            created_by = createdByName,
            callref = lastCallRef + 1,
            staffid = model.staffid,
            staff = assignedStaffName,
            status = model.status,
            typeid = model.typeid,
            datescheduled = model.datescheduled,
            start_time = model.start_time,
            duration = model.duration,
            date_created = DateTime.Now,
        };

        if (AbpSession.TenantId != null)
            newCallOff.TenantId = (int)AbpSession.TenantId;

        try
        {
            await _callOffRepository.InsertAsync(newCallOff);
        }
        catch (Exception ex)
        {
            throw;
        }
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
                Staff = vCallOff.Staff,
                StartTime = vCallOff.StartTime,
                CustomerId = vCallOff.CustomerId,
                Company = vCallOff.Company,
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

    public async Task<List<VscheduleCustomerDto>> GetCustomersByDateRange(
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
                CustomerId = task.CustomerId,
            })
            .Distinct()
            .ToListAsync();

        return result;
    }

    public async Task<CallOff> GetCallOffByReference(int callRef)
    {
        var callOff = await _callOffRepository
            .GetAll()
            .Where(c => c.callref == callRef)
            .FirstOrDefaultAsync();

        if (callOff == null)
            return null;

        return callOff;
    }

    public async Task<List<CalloffDto>> GetAllCallOffsByDateRange(
        DateTime startDate,
        DateTime endDate,
        string currentView
    )
    {
        var bankHoliday = await _staff_bankHolidayRepository
            .GetAll()
            .Where(x =>
                x.fromdate.Date <= endDate.Date
                && x.todate.Date >= startDate.Date
                && x.deleted == false
            )
            .ToListAsync();

        var staffHoliday = await _Staff_holidayRepository
            .GetAll()
            .Where(x =>
                x.fromdate.Date <= endDate.Date
                && x.todate.Date >= startDate.Date
                && x.deleted == false
            )
            .ToListAsync();

        var callOffs = await _callOffRepository
            .GetAll()
            .Where(c =>
                c.status > 5
                && c.staffid > 0
                && c.deleted == 0
                && c.datescheduled.Date <= endDate.Date
                && c.datescheduled.Date >= startDate.Date
            )
            .OrderBy(c => c.datescheduled)
            .ThenBy(c => c.staffid)
            .ThenBy(c => c.start_time)
            .ToListAsync();

        int totalWorkingMinutes = 10 * 60;
        TimeSpan workingStartTime = new(8, 0, 0);

        List<CalloffDto> result = [];

        foreach (var callOff in callOffs)
        {
            int taskDurationMinutes = (int)(callOff.duration / 100.0 * totalWorkingMinutes);

            DateTime startDateTime =
                result
                    .LastOrDefault(r =>
                        r.staffid == callOff.staffid
                        && r.StartDate.Date == callOff.datescheduled.Date
                    )
                    ?.EndDate ?? callOff.datescheduled.Date.Add(workingStartTime);

            DateTime endDateTime = startDateTime.AddMinutes(taskDurationMinutes);
            string description = GetHolidayText(callOff, bankHoliday, staffHoliday);

            result.Add(
                new CalloffDto
                {
                    Id = callOff.Id,
                    AM = callOff.AM,
                    EndDate = endDateTime,
                    notes = callOff.notes,
                    status = callOff.status,
                    typeid = callOff.typeid,
                    siteid = callOff.siteid,
                    StartDate = startDateTime,
                    colours = callOff.colours,
                    staffid = callOff.staffid,
                    callref = callOff.callref,
                    sitetext = callOff.sitetext,
                    duration = callOff.duration,
                    note_count = callOff.note_count,
                    requested_by = callOff.requested_by,
                    plot_description = callOff.plot_description.Trim(),
                    Text = GetDescriptionForTasks(callOff, description),
                }
            );
        }

        return result;
    }

    private static string GetDescriptionForTasks(CallOff callOff, string description)
    {
        if (callOff.typeid == 5 && !string.IsNullOrEmpty(callOff.plot_description.Trim()))
            return callOff.plot_description.Trim();
        else if (callOff.typeid == 6)
            return "In Office".ToUpper();
        else if (callOff.typeid == 10)
            return "Unavailable";
        else
            return description.Trim();
    }

    private static string GetHolidayText(
        CallOff callOff,
        List<Staff_bankholiday> bankHolidays,
        List<Staff_holiday> staffHolidays
    )
    {
        var bankHolidayDescription = bankHolidays
            .Where(bh =>
                bh.fromdate.Date <= callOff.datescheduled.Date
                && bh.todate.Date >= callOff.datescheduled.Date
            )
            .Select(bh => bh.description.Trim())
            .FirstOrDefault();

        if (!string.IsNullOrEmpty(bankHolidayDescription))
            return bankHolidayDescription;

        var staffHolidayType = staffHolidays
            .Where(sh =>
                sh.deleted == false
                && sh.staffid == callOff.staffid
                && sh.todate.Date >= callOff.datescheduled.Date
                && sh.fromdate.Date <= callOff.datescheduled.Date
            )
            .Select(sh => (HolidayType?)sh.type)
            .DefaultIfEmpty(null)
            .FirstOrDefault();

        if (staffHolidayType is not null && Enum.IsDefined(typeof(HolidayType), staffHolidayType))
        {
            return staffHolidayType.ToString();
        }

        return $"{callOff.callref}-{callOff.sitetext.Trim()}";
    }

    public async Task<List<CalloffDto>> GetCallOffsByDateRangeAndCustomerAsync(
        DateTime startDate,
        DateTime endDate,
        int customerId
    )
    {
        var result = await _VCallOffRepository
            .GetAll()
            .Where(v =>
                v.DateScheduled.Date >= startDate.Date
                && v.DateScheduled.Date <= endDate.Date
                && v.CustomerId == customerId
                && v.Deleted == 0
            )
            .OrderBy(v => v.CallRef)
            .Select(v => new CalloffDto
            {
                staff = v.Staff,
                status = v.Status,
                typeid = v.TypeId,
                callref = v.CallRef,
                sitetext = v.SiteText,
                siteName = v.SiteName,
                totalprice = v.TotalPrice,
                datescheduled = v.DateScheduled,
                plot_description = v.PlotDescription,
            })
            .ToListAsync();
        return result;
    }

    public async Task<PaginatedResult<CallOff>> GetDeletedCallOffsPaginated(
        int page,
        int pageSize,
        bool getDeletedCallOffs
    )
    {
        if (!_callOffCache.TryGetValue(getDeletedCallOffs, out var cachedData))
        {
            var query = _callOffRepository.GetAll().Where(co => co.deleted == 1);

            query = getDeletedCallOffs
                ? query.Where(co => co.typeid != 7 && co.typeid != 6)
                : query.Where(co => co.typeid == 6);

            cachedData = await query
                .OrderByDescending(co => co.callref)
                .ThenBy(co => co.Id)
                .ToListAsync();

            _callOffCache[getDeletedCallOffs] = cachedData;
        }

        if (pageSize == 0)
        {
            return new PaginatedResult<CallOff>
            {
                TotalCount = cachedData.Count,
                Data = cachedData,
            };
        }

        // Apply pagination
        var totalCount = cachedData.Count;
        var data = cachedData.Skip((page - 1) * pageSize).Take(pageSize).ToList();

        return new PaginatedResult<CallOff> { TotalCount = totalCount, Data = data };
    }

    public async Task<List<Audit>> GetAuditLogForCallRef(int callRef)
    {
        List<Audit> query = await _auditRepository
            .GetAll()
            .Where(x => x.callref == callRef && x.type != 15)
            .OrderByDescending(x => x.Id)
            .ToListAsync();

        return query;
    }

    public async Task<List<VCalloffService>> GetVCallOffServices(int callRef)
    {
        var query = await _vCallOffServiceRepository
            .GetAll()
            .Where(x => x.CallRef == callRef)
            .OrderBy(x => x.CallRef)
            .ToListAsync();
        return query;
    }

    public async Task<List<VSiteNotes>> GetVSiteNotes(int callRef)
    {
        var query = await _vsiteNotesRepository
            .GetAll()
            .Where(x => x.CallRef == callRef)
            .OrderByDescending(x => x.Important)
            .ToListAsync();

        return query;
    }

    public enum HolidayType
    {
        Holiday,
        Sick,
        Maternity,
        Training,
        Other,
    }
}
