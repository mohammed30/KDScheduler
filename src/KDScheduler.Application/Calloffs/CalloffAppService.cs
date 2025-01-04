using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.ComponentModel.Design;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.UI;
using Castle.MicroKernel.Internal;
using KDScheduler.Audits;
using KDScheduler.Authorization;
using KDScheduler.Calloffs;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.CallOffs.Dtos;
using KDScheduler.CallOffServicePath;
using KDScheduler.Plot_services;
using KDScheduler.Plots;
using KDScheduler.Reminder;
using KDScheduler.Sites;
using KDScheduler.Staff_bankholidays;
using KDScheduler.Staff_holidays;
using KDScheduler.Staffs;
using KDScheduler.Staffs.Dtos;
using KDScheduler.VCallOff;
using KDScheduler.VCallOffService;
using KDScheduler.VScheduleCustomer;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using Stripe;

namespace KDScheduler.CallOffs;

[AbpAuthorize(AppPermissions.Pages_Calloff)]
public class CallOffAppService(
    IRepository<Site> siteRepository,
    IRepository<Plot> plotRepository,
    IRepository<Staff> staffRepository,
    IRepository<Audit> auditRepository,
    IRepository<CallOff> callOffRepository,
    IRepository<VCalloff> vCallOffRepository,
    IRepository<Reminders> reminderRepository,
    IRepository<VSiteNotes> VSiteNotesRepository,
    IRepository<Plot_service> plot_serviceRepository,
    IRepository<Staff_holiday> staff_holidayRepository,
    IRepository<VCalloffService> vCallOffServiceRepository,
    IRepository<Staff_bankholiday> staff_bankHolidayRepository,
    IRepository<VscheduleCustomer> vScheduleCustomerRepository,
    IRepository<CallOffService> callOffServiceRepository
) : KDSchedulerAppServiceBase, ICallOffAppService
{
    private readonly SemaphoreSlim semaphoreSlim = new(1);
    private static readonly ConcurrentDictionary<int, string> _customerCache = new();
    private static readonly ConcurrentDictionary<bool, List<CallOff>> _callOffCache = new();

    #region Queries

    [AbpAuthorize(AppPermissions.Pages_Calloff_Create)]
    public async Task<string> CheckConflictBeforeInsert(CalloffDto model)
    {
        var hasConflict = await callOffRepository
            .GetAll()
            .Where(x =>
                x.staffid == model.staffid
                && x.datescheduled.Date == model.datescheduled.Date
                && x.status > 5
                && x.deleted == 0
            )
            .ToListAsync();

        if (hasConflict.Count != 0)
        {
            foreach (var item in hasConflict)
            {
                return GetDescriptionForTasks(item, string.Empty);
            }
        }
        return string.Empty;
    }

    public async Task<List<VCalloffDto>> GetOutstandingCallOffs()
    {
        var vCallOffQuery = await vCallOffRepository
            .GetAll()
            .Where(vCallOff =>
                vCallOff.Status == (int)CallOffStatus.PartAssigned && vCallOff.Deleted == 0
            )
            .OrderByDescending(x => x.CallRef)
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
                PlotDescription = vCallOff.PlotDescription.Trim(),
                DateScheduled = vCallOff.DateScheduled.AddHours(9),
                ServiceDescription = vCallOff.ServiceDescription.Trim(),
                CallDesc = vCallOff.CallRef + "-" + vCallOff.SiteText.Trim(),
                EndDate = vCallOff
                    .DateScheduled.AddHours(9)
                    .AddMinutes(vCallOff.StartTime)
                    .AddMinutes(vCallOff.Duration / 100.0 * 480),
                Staff = vCallOff.Staff,
                Company = vCallOff.Company,
                StartTime = vCallOff.StartTime,
                CustomerId = vCallOff.CustomerId ?? 0,
            })
            .AsNoTracking()
            .ToListAsync();

        return vCallOffQuery;
    }

    public async Task<List<VCalloffDto>> GetCancellationCallOffs()
    {
        try
        {
            var query = await callOffRepository
                .GetAll()
                .Where(callOff =>
                    callOff.deleted == 0
                    && callOff.status < 7
                    && callOff.ftc_status == 0
                    && callOff.next_available == true
                    && callOff.TenantId == AbpSession.TenantId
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
                    StaffId = callOff.staffid,
                    CallRef = callOff.callref,
                    SiteText = callOff.sitetext.Trim(),
                    JobNotes = callOff.job_notes,
                    CreatedBy = callOff.created_by.Trim(),
                    DateScheduled = callOff.datescheduled,
                    IndexStaffQty = callOff.index_staff_qty,
                    PlotDescription = callOff.plot_description.Trim(),
                    ServiceDescription = callOff.service_description.Trim(),
                    CallDesc = callOff.callref + "-" + callOff.sitetext.Trim(),
                })
                .ToListAsync();

            return query;
        }
        catch (Exception ex)
        {
            throw;
        }
    }

    public async Task<List<VscheduleCustomerDto>> GetCustomersByDateRange(
        DateTime startDate,
        DateTime endDate
    )
    {
        var result = await vScheduleCustomerRepository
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
        var callOff = await callOffRepository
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
        List<CalloffDto> result = [];
        int totalWorkingMinutes = 10 * 60;
        TimeSpan workingStartTime = new(8, 0, 0);

        var bankHoliday = await staff_bankHolidayRepository
            .GetAll()
            .Where(x =>
                x.fromdate.Date <= endDate.Date && x.todate.Date >= startDate.Date && !x.deleted
            )
            .ToListAsync();

        var staffHoliday = await staff_holidayRepository
            .GetAll()
            .Where(x =>
                x.fromdate.Date <= endDate.Date && x.todate.Date >= startDate.Date && !x.deleted
            )
            .ToListAsync();
        try
        {
            var callOffs = await callOffRepository
                .GetAll()
                .Where(c =>
                    c.status > 5
                    && c.staffid > 0
                    && c.deleted == 0
                    && c.datescheduled.Date.AddDays(
                        (c.duration + c.start_time) / 100.0 * totalWorkingMinutes / (24 * 60)
                    ) >= startDate.Date
                    && c.datescheduled.Date <= endDate.Date
                )
                .OrderBy(c => c.datescheduled)
                .ThenBy(c => c.staffid)
                .ThenBy(c => c.start_time)
                .ToListAsync();

            foreach (var callOff in callOffs)
            {
                int taskDurationMinutes = (int)(callOff.duration / 100.0 * totalWorkingMinutes);
                TimeSpan startTimeOffset = TimeSpan.FromMinutes(callOff.start_time);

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
                        start_time = callOff.start_time,
                        note_count = callOff.note_count,
                        ftc_status = callOff.ftc_status,
                        created_by = callOff.created_by,
                        totalprice = callOff.totalprice,
                        notesprice = callOff.notesprice,
                        datescheduled = callOff.datescheduled,
                        requested_by = callOff.requested_by,
                        job_notes = callOff.job_notes?.Trim(),
                        next_available = callOff.next_available,
                        index_staff_qty = callOff.index_staff_qty,
                        hide_site_notes = callOff.hide_site_notes,
                        hide_spec_notes = callOff.hide_spec_notes,
                        plot_description = callOff.plot_description?.Trim(),
                        Text = GetDescriptionForTasks(callOff, description),
                        service_description = callOff.service_description?.Trim(),
                    }
                );
            }

            return result;
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException("Error when get all tasks", ex.Message);
        }
    }

    private static string GetDescriptionForTasks(CallOff callOff, string description)
    {
        return callOff.typeid switch
        {
            (int)CallOffType.Meeting when !string.IsNullOrEmpty(callOff.plot_description.Trim()) =>
                callOff.plot_description.Trim(),
            (int)CallOffType.Snag => $"{callOff.callref} - Snag",
            (int)CallOffType.SnagExtra => $"{callOff.callref} - Snag + Extra",
            (int)CallOffType.Extra => $"{callOff.callref} - Extra",
            (int)CallOffType.InOffice when callOff.status == (int)CallOffStatus.Assigned =>
                "In Office".ToUpper(),
            (int)CallOffType.UnAvailable when callOff.status == (int)CallOffStatus.Assigned =>
                "Unavailable",
            _ => description.Trim(),
        };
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

        return $"{callOff.callref} - $({callOff.totalprice})";
    }

    public async Task<List<CalloffDto>> GetCallOffsByDateRangeAndCustomerAsync(
        DateTime startDate,
        DateTime endDate,
        int customerId
    )
    {
        var result = await vCallOffRepository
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
                index_staff_qty = v.IndexStaffQty,
                plot_description = v.PlotDescription,
            })
            .ToListAsync();
        return result;
    }

    public async Task<PaginatedResult<CallOff>> GetDeletedCallOffsPaginated(
        int page,
        int pageSize,
        bool getDeletedCallOffs,
        string filter = null,
        string sort = null
    )
    {
        if (page < 1)
            throw new ArgumentException("Page number must be greater than 0.", nameof(page));
        if (pageSize < 0)
            throw new ArgumentException("Page size cannot be negative.", nameof(pageSize));

        if (!_callOffCache.TryGetValue(getDeletedCallOffs, out var cachedData))
        {
            var query = callOffRepository.GetAll().Where(co => co.deleted == 1);

            query = getDeletedCallOffs
                ? query.Where(co => co.typeid != 7 && co.typeid != 6)
                : query.Where(co => co.typeid == 6);

            cachedData = await query
                .OrderByDescending(co => co.callref)
                .ThenBy(co => co.Id)
                .ToListAsync();

            _callOffCache[getDeletedCallOffs] = cachedData;
        }

        var filteredData = cachedData;
        if (!string.IsNullOrEmpty(filter) && filter is not null)
            filteredData = ApplyFilter(filteredData, filter);

        if (!string.IsNullOrEmpty(sort) && sort is not null)
            filteredData = ApplySorting(filteredData, sort);

        var totalCount = filteredData.Count;
        var data = filteredData.Skip((page - 1) * pageSize).Take(pageSize).ToList();

        return new PaginatedResult<CallOff> { TotalCount = totalCount, Data = data };
    }

    private static List<CallOff> ApplyFilter(List<CallOff> query, string filter)
    {
        var filters = JsonConvert.DeserializeObject<object[]>(filter);
        query = ApplyDynamicFilters(query, filters);
        return query;
    }

    private static List<CallOff> ApplyDynamicFilters(List<CallOff> query, object[] filters)
    {
        if (filters == null || filters.Length == 0)
            return query;

        List<CallOff> result = query;

        for (int i = 0; i < filters.Length; i++)
        {
            if (filters[i] is JArray filterArray)
            {
                var value = filterArray[2]?.ToString();
                var condition = filterArray[1]?.ToString();
                var propertyName = filterArray[0]?.ToString();

                switch (condition)
                {
                    case "=" when propertyName == "callref" && int.TryParse(value, out int callRef):
                    {
                        result = result.Where(co => co.callref == callRef).ToList();
                        break;
                    }

                    case "contains" when propertyName == "typeid":
                    {
                        result = result.Where(co => co.typeid.ToString().Contains(value)).ToList();
                        break;
                    }

                    case "contains" when propertyName == "deleted":
                    {
                        result = result.Where(co => co.deleted.ToString().Contains(value)).ToList();
                        break;
                    }

                    case "contains" when propertyName == "siteText":
                    {
                        result = result.Where(co => co.sitetext.Contains(value)).ToList();
                        break;
                    }
                }
            }
            else if (filters[i]?.ToString() == "or")
            {
                var nextFilters = filters.Skip(i + 1).ToArray();
                result = result.Union(ApplyDynamicFilters(query, nextFilters)).ToList();
                break;
            }
        }

        return result;
    }

    private static List<CallOff> ApplySorting(List<CallOff> query, string sort)
    {
        var sortingParams = JsonConvert.DeserializeObject<List<SortParam>>(sort);

        foreach (var sortParam in sortingParams)
        {
            switch (sortParam.Selector)
            {
                case "callref":
                {
                    query = sortParam.Desc
                        ? [.. query.OrderByDescending(co => co.callref)]
                        : [.. query.OrderBy(co => co.callref)];
                    break;
                }

                case "siteText":
                {
                    query = sortParam.Desc
                        ? [.. query.OrderByDescending(co => co.sitetext)]
                        : [.. query.OrderBy(co => co.sitetext)];
                    break;
                }

                case "typeid":
                {
                    query = sortParam.Desc
                        ? [.. query.OrderByDescending(co => co.typeid)]
                        : [.. query.OrderBy(co => co.typeid)];
                    break;
                }
            }
        }

        return query;
    }

    public async Task<List<Audit>> GetAuditLogForCallRef(int callRef)
    {
        List<Audit> query = await auditRepository
            .GetAll()
            .Where(x => x.callref == callRef && x.type != 15)
            .OrderByDescending(x => x.Id)
            .ToListAsync();

        return query;
    }

    public async Task<List<VCalloffService>> GetVCallOffServices(int callRef)
    {
        var query = await vCallOffServiceRepository
            .GetAll()
            .Where(x => x.CallRef == callRef)
            .OrderBy(x => x.CallRef)
            .ToListAsync();
        return query;
    }

    public async Task<List<VSiteNotes>> GetVSiteNotes(int callRef)
    {
        var query = await VSiteNotesRepository
            .GetAll()
            .Where(x => x.CallRef == callRef)
            .OrderByDescending(x => x.Important)
            .ToListAsync();

        return query;
    }

    public async Task<List<CallOffService>> GetCallOffServices(int callRef)
    {
        return await callOffServiceRepository
            .GetAll()
            .Where(callOff => callOff.CallRef == callRef && !callOff.Deleted)
            .ToListAsync();
    }

    public async Task<SiteResult> GetSiteDetails(int callRef)
    {
        var callOff = await callOffRepository
            .GetAll()
            .FirstOrDefaultAsync(x => x.callref == callRef);

        if (callOff is null)
        {
            return new SiteResult();
        }

        return siteRepository
            .GetAll()
            .Where(site => site.Id == callOff.siteid && !site.deleted)
            .Select(site => new SiteResult
            {
                Company = site.company,
                Site =
                    $"{site.site_name.Trim()} {site.site_address_1.Trim()} {site.site_address_2.Trim()} {site.site_address_3.Trim()}",
                Site2 = $"{site.site_address_4.Trim()} {site.site_address_5.Trim()}",
            })
            .FirstOrDefault();
    }

    public async Task<List<OutStandingCallOffDto>> GetAllOutStandingCallOffs()
    {
        var callOffs = await vCallOffRepository
            .GetAll()
            .Where(x => x.Status == 4 && x.Deleted == 0)
            .OrderByDescending(x => x.Id)
            .ToListAsync();

        var missingCustomerIds = callOffs
            .Select(x => x.CustomerId ?? 0)
            .Distinct()
            .Where(customerId => !_customerCache.ContainsKey(customerId))
            .ToList();

        if (missingCustomerIds.Count != 0)
        {
            var missingCustomers = await vScheduleCustomerRepository
                .GetAll()
                .Where(c => missingCustomerIds.Contains(c.CustomerId))
                .ToListAsync();

            foreach (var customer in missingCustomers)
            {
                _customerCache.TryAdd(customer.CustomerId, customer.Company ?? "");
            }
        }

        var result = callOffs
            .Select(x => new OutStandingCallOffDto
            {
                Id = x.Id,
                CallOffNo = x.CallRef,
                Type = GetType(x.TypeId),
                Customer = _customerCache.TryGetValue(x.CustomerId ?? 0, out var company)
                    ? company.Trim()
                    : "Unknown",
                Site = x.SiteText.Trim(),
                Plots = x.PlotDescription.Trim(),
                Service = x.ServiceDescription.Trim(),
                Date = x.DateScheduled,
                Status = x.Status,
                TypeId = x.TypeId,
                DateScheduled = x.DateScheduled,
                StartTime = x.StartTime,
                EndTime = x.StartTime + (x.Duration * 0.6),
                EndDate = x
                    .DateScheduled.AddHours(9)
                    .AddMinutes(x.StartTime)
                    .AddMinutes(x.Duration / 100.0 * 480),
            })
            .ToList();

        return result;
    }

    private static string GetType(int typeId)
    {
        return typeId switch
        {
            (int)CallOffType.CallOff => "Call Off",
            (int)CallOffType.Snag => "Snag",
            (int)CallOffType.SiteVisit => "Site Visit",
            (int)CallOffType.SnagExtra => "Snag + Extra",
            (int)CallOffType.Meeting => "Meeting",
            (int)CallOffType.InOffice => "In Office",
            (int)CallOffType.SnagCallOff => "Snag CallOff",
            (int)CallOffType.UnAvailable => "unAvailable",
            _ => typeId.ToString(),
        };
    }

    public async Task<List<StaffDto>> GetStaffForCallOff(int callRef)
    {
        var callOffs = await callOffRepository
            .GetAll()
            .Where(x => x.callref == callRef)
            .Select(x => x.staffid)
            .ToListAsync();

        List<Staff> staff = await staffRepository
            .GetAll()
            .Where(x => callOffs.Contains(x.Id))
            .ToListAsync();

        return ObjectMapper.Map<List<StaffDto>>(staff);
    }

    #endregion

    #region Command

    #region UpdateSnagAndMeetingCallOff
    [AbpAuthorize(AppPermissions.Pages_Calloff_Edit)]
    public async Task UpdateSnagAndMeetingCallOff(CalloffDto model)
    {
        var callOffs = await callOffRepository
            .GetAll()
            .Where(c => c.callref == model.callref)
            .ToListAsync();

        if (callOffs.Count == 0)
            return;

        var changes = new List<string>();
        var updatedColumns = GetUpdatedColumns(callOffs.FirstOrDefault(), model);
        TrackChanges(callOffs.FirstOrDefault(), model, changes, updatedColumns);

        if (changes.Count != 0)
        {
            foreach (var callOff in callOffs)
            {
                ApplyUpdates(callOff, model, updatedColumns);
                await callOffRepository.UpdateAsync(callOff);
            }
            await DeleteUnnecessaryCallOff(model);
            await CreateAuditEntry(callOffs.FirstOrDefault(), model, changes);
            try
            {
                await CurrentUnitOfWork.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message);
            }
        }
    }

    private static List<string> GetUpdatedColumns(CallOff callOff, CalloffDto model)
    {
        var updatedColumns = new List<string>();

        void AddColumnIfChanged<T>(T original, T updated, string columnName)
        {
            if (!EqualityComparer<T>.Default.Equals(original, updated))
            {
                updatedColumns.Add(columnName);
            }
        }

        AddColumnIfChanged(
            callOff.requested_by.Trim(),
            model.requested_by.Trim(),
            nameof(model.requested_by)
        );
        AddColumnIfChanged(callOff.datescheduled, model.datescheduled, nameof(model.datescheduled));
        AddColumnIfChanged(
            callOff.service_description.Trim(),
            model.service_description,
            nameof(model.service_description)
        );
        AddColumnIfChanged(callOff.notesprice, model.notesprice, nameof(model.notesprice));
        AddColumnIfChanged(callOff.totalprice, model.totalprice, nameof(model.totalprice));
        AddColumnIfChanged(
            callOff.hide_site_notes,
            model.hide_site_notes,
            nameof(model.hide_site_notes)
        );
        AddColumnIfChanged(
            callOff.hide_spec_notes,
            model.hide_spec_notes,
            nameof(model.hide_spec_notes)
        );
        AddColumnIfChanged(callOff.job_notes.Trim(), model.job_notes, nameof(model.job_notes));
        AddColumnIfChanged(callOff.typeid, model.typeid, nameof(model.typeid));
        AddColumnIfChanged(
            callOff.plot_description.Trim(),
            model.plot_description.Trim(),
            nameof(model.plot_description)
        );
        AddColumnIfChanged(callOff.sitetext.Trim(), model.sitetext, nameof(model.sitetext));
        AddColumnIfChanged(callOff.duration, model.duration, nameof(model.duration));
        AddColumnIfChanged(
            callOff.index_staff_qty,
            model.index_staff_qty,
            nameof(model.index_staff_qty)
        );
        AddColumnIfChanged(callOff.status, model.status, nameof(model.status));
        AddColumnIfChanged(
            callOff.next_available,
            model.next_available,
            nameof(model.next_available)
        );
        AddColumnIfChanged(callOff.notes?.Trim(), model.notes?.Trim(), nameof(model.notes));
        AddColumnIfChanged(
            callOff.job_notes.Trim(),
            model.job_notes.Trim(),
            nameof(model.job_notes)
        );
        //AddColumnIfChanged(callOff.start_time, model.start_time, nameof(model.start_time));

        return updatedColumns;
    }

    private static void ApplyUpdates(CallOff callOff, CalloffDto model, List<string> updatedColumns)
    {
        foreach (var columnName in updatedColumns)
        {
            var callOffProperty = typeof(CallOff).GetProperty(columnName);
            var modelProperty = typeof(CalloffDto).GetProperty(columnName);

            if (callOffProperty != null && modelProperty != null)
            {
                var newValue = modelProperty.GetValue(model);
                callOffProperty.SetValue(callOff, newValue);
            }
        }
    }

    private async Task CreateAuditEntry(CallOff callOff, CalloffDto model, List<string> changes)
    {
        var plot = await plot_serviceRepository.FirstOrDefaultAsync(x =>
            x.callref == model.callref
        );
        var customer = await vCallOffRepository.FirstOrDefaultAsync(x =>
            x.CallRef == model.callref
        );
        var staff = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
        var createdByName = staff?.fullname.Trim() ?? "admin";

        var auditEntry = new Audit
        {
            siteid = callOff.siteid,
            plotid = plot?.plotid ?? 0,
            customerid = customer?.CustomerId ?? 0,
            callref = model.callref,
            description = $"Edit Snag: {callOff.callref}",
            type = model.typeid,
            fullname = createdByName,
            staffid = (int)AbpSession.UserId,
            date = DateTime.Now,
            fulldescription = string.Join(Environment.NewLine, changes),
        };

        await auditRepository.InsertAsync(auditEntry);
    }

    private async Task DeleteUnnecessaryCallOff(CalloffDto model)
    {
        var callOffToDelete = await callOffRepository.FirstOrDefaultAsync(c =>
            c.index_staff_number > c.index_staff_qty && c.callref == model.callref && c.callref > 0
        );

        if (callOffToDelete != null)
        {
            await callOffRepository.DeleteAsync(callOffToDelete);
        }
    }

    private static void TrackChanges(
        CallOff originalCallOff,
        CalloffDto model,
        List<string> changes,
        List<string> updatedColumns
    )
    {
        foreach (var columnName in updatedColumns)
        {
            var callOffProperty = typeof(CallOff).GetProperty(columnName);
            var modelProperty = typeof(CalloffDto).GetProperty(columnName);

            if (callOffProperty != null && modelProperty != null)
            {
                var oldValue = callOffProperty.GetValue(originalCallOff);
                var newValue = modelProperty.GetValue(model);

                if (!Equals(oldValue, newValue))
                {
                    if (columnName == nameof(model.typeid))
                    {
                        var oldEnumValue = (CallOffType)oldValue;
                        var newEnumValue = (CallOffType)newValue;

                        string changeDescription =
                            $"{columnName} changed from '{GetEnumDescription(oldEnumValue)}' to '{GetEnumDescription(newEnumValue)}'";
                        changes.Add(changeDescription);
                    }
                    else
                    {
                        changes.Add($"{columnName} changed from '{oldValue}' to '{newValue}'");
                    }
                }
            }
        }
    }

    private static string GetEnumDescription(CallOffType callOffType)
    {
        return callOffType switch
        {
            CallOffType.CallOff => "Call Off",
            CallOffType.Snag => "Snag",
            CallOffType.SiteVisit => "Site Visit",
            CallOffType.Extra => "Extra",
            CallOffType.SnagExtra => "Snag + Extra",
            CallOffType.Meeting => "Meeting",
            CallOffType.InOffice => "In Office",
            CallOffType.SickAndHoliday => "Sick and Holiday",
            CallOffType.SnagCallOff => "Snag Call Off",
            CallOffType.UnAvailable => "Unavailable",
            _ => "Unknown",
        };
    }
    #endregion

    [AbpAuthorize(AppPermissions.Pages_Calloff_Edit)]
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
            if (AbpSession.TenantId != null)
                callOff.TenantId = (int)AbpSession.TenantId;
            await callOffRepository.InsertAsync(callOff);
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException("An error occurred while creating the call-off.", ex);
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Edit)]
    protected virtual async Task Update(CreateOrEditCalloffDto input)
    {
        var calloff = await callOffRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, calloff);
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Delete)]
    public virtual async Task Delete(int Id, bool isRemove)
    {
        if (isRemove)
        {
            await RemoveFromCalendar(Id);
        }
        else
        {
            await DeleteNoteAndUnavailable(Id);
        }
    }

    private async Task DeleteNoteAndUnavailable(int Id)
    {
        // 1- update callOf table
        var callOff = await callOffRepository.FirstOrDefaultAsync(Id);
        if (callOff is not null)
        {
            string staff = callOff.staff.Trim();
            int staffId = callOff.staffid;
            callOff.status = (int)CallOffStatus.UnAssigned;
            callOff.deleted = 1;
            callOff.staffid = 0;
            callOff.staff = string.Empty;

            await callOffRepository.UpdateAsync(callOff);

            // 2- update audit table
            var customer = await vCallOffRepository.FirstOrDefaultAsync(x =>
                x.CallRef == callOff.callref
            );
            var userCreated = await staffRepository.FirstOrDefaultAsync(x =>
                x.Id == AbpSession.UserId
            );
            var userName = userCreated?.fullname.Trim() ?? "admin";
            var auditModel = new Audit
            {
                siteid = callOff.siteid,
                plotid = 0,
                customerid = customer is not null ? customer.CustomerId ?? 0 : 0,
                callref = callOff.callref,
                description = $"Deleted CALLOFF Ref: {callOff.callref} Against {staff}",
                type = 1,
                fullname = userName,
                staffid = staffId,
                date = DateTime.Now,
                fulldescription = "",
            };
            await auditRepository.InsertAsync(auditModel);

            // 3- update plot service
            var plotService = await plot_serviceRepository.FirstOrDefaultAsync(x =>
                x.callref == callOff.callref
            );
            if (plotService is not null)
            {
                plotService.status = 0;
                plotService.last_update = null;
                await plot_serviceRepository.UpdateAsync(plotService);
            }
            var checkAndUpdatePlotService = await plot_serviceRepository
                .GetAll()
                .Where(x => x.status == 0 && x.callref > 0)
                .ToListAsync();
            foreach (var item in checkAndUpdatePlotService)
            {
                item.callref = 0;
                item.assigned = string.Empty;
                item.last_update = null;
                await plot_serviceRepository.UpdateAsync(item);
            }

            // 4- update callOff
            var updateCallOffsNotDeleted = await callOffRepository
                .GetAll()
                .Where(x => x.deleted == 0 && x.callref == callOff.callref)
                .ToListAsync();
            foreach (var item in updateCallOffsNotDeleted)
            {
                item.index_staff_qty = 0;
                await callOffRepository.UpdateAsync(item);
            }

            await CurrentUnitOfWork.SaveChangesAsync();

            // 5- update site
            var site = await siteRepository.FirstOrDefaultAsync(x => x.id == callOff.siteid);

            if (site is not null)
            {
                var completePercentage = await CalculateCompleteSite(site.id);
                site.status = 0;
                site.complete = (int)completePercentage;
                await siteRepository.UpdateAsync(site);
            }

            // 6 - update reminder
            var reminder = await reminderRepository.FirstOrDefaultAsync(x =>
                x.reference == callOff.callref
            );
            if (reminder is not null)
            {
                reminder.deleted = true;
                await reminderRepository.UpdateAsync(reminder);
            }
        }
        await CurrentUnitOfWork.SaveChangesAsync();
    }

    private async Task RemoveFromCalendar(int Id)
    {
        try
        {
            CallOff callOff = await callOffRepository.FirstOrDefaultAsync(Id);

            if (callOff is not null)
            {
                var staff = callOff.staff;
                var staffId = callOff.staffid;
                callOff.staffid = 0;
                callOff.staff = string.Empty;
                callOff.status = (int)CallOffStatus.PartAssigned;
                await callOffRepository.UpdateAsync(callOff);

                // 2- update audit table
                var customer = await vCallOffRepository.FirstOrDefaultAsync(x =>
                    x.CallRef == callOff.callref
                );
                var userCreated = await staffRepository.FirstOrDefaultAsync(x =>
                    x.Id == AbpSession.UserId
                );
                var userName = userCreated?.fullname.Trim() ?? "admin";
                var auditModel = new Audit
                {
                    type = 1,
                    plotid = 0,
                    staffid = staffId,
                    date = DateTime.Now,
                    fulldescription = null,
                    siteid = callOff.siteid,
                    callref = callOff.callref,
                    fullname = userName,
                    customerid = customer is not null ? customer.CustomerId ?? 0 : 0,
                    description = $"Remove CALLOFF Ref: {callOff.callref} Against {staff}",
                };
                await auditRepository.InsertAsync(auditModel);

                // 3- plot_service
                var plotServices = await plot_serviceRepository
                    .GetAll()
                    .Where(x => x.callref == callOff.callref)
                    .ToListAsync();
                foreach (var plotService in plotServices)
                {
                    plotService.last_update = null;
                    plotService.status = (int)CallOffStatus.PartAssigned;
                    await plot_serviceRepository.UpdateAsync(plotService);
                }
                var plotServices2 = await plot_serviceRepository
                    .GetAll()
                    .Where(x => x.status == 0 && x.callref > 0)
                    .ToListAsync();
                foreach (var item in plotServices2)
                {
                    item.callref = 0;
                    item.assigned = string.Empty;
                    await plot_serviceRepository.UpdateAsync(item);
                }

                // 4- update callOff
                var updateCallOffsNotDeleted = await callOffRepository
                    .GetAll()
                    .Where(x => x.callref == callOff.callref)
                    .ToListAsync();
                foreach (var item in updateCallOffsNotDeleted)
                {
                    item.index_staff_qty++;
                    await callOffRepository.UpdateAsync(item);
                }

                await CurrentUnitOfWork.SaveChangesAsync();

                // 5- update site
                var site = await siteRepository.FirstOrDefaultAsync(x => x.id == callOff.siteid);
                if (site is not null)
                {
                    var completePercentage = await CalculateCompleteSite(site.id);
                    site.status = 0;
                    site.complete = (int)completePercentage;
                    await siteRepository.UpdateAsync(site);
                }
            }

            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw;
        }
    }

    private async Task<double> CalculateCompleteSite(int siteId)
    {
        double completedPercentage;
        var plots = await plotRepository.GetAll().Where(p => p.siteid == siteId).ToListAsync();
        var plotServices = await plot_serviceRepository
            .GetAll()
            .Where(ps => ps.siteid == siteId && !ps.deleted)
            .ToListAsync(); // All plot services for the site

        if (plots.Count == 0)
        {
            completedPercentage = 0;
        }
        else
        {
            var totalPlots = plots.Count;
            var plotCompletionPercentages = plots.Select(plot =>
            {
                var servicesForPlot = plotServices.Where(ps => ps.plotid == plot.Id);
                var totalServices = servicesForPlot.Count();

                if (totalServices == 0)
                    return 0.0;

                var completedServices = servicesForPlot.Count(ps => ps.status == 3);
                return (double)completedServices / totalServices;
            });

            var plotsCompleted = plotCompletionPercentages.Sum();
            completedPercentage = plotsCompleted / totalPlots * 100;

            int completedStatus = completedPercentage switch
            {
                0 => 0,
                100 => 2,
                _ => 1,
            };
        }
        return completedPercentage;
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Create)]
    public async Task<CalloffDto> CreateNewCallOff(CalloffDto model)
    {
        var callOff = ObjectMapper.Map<CallOff>(model);
        var staff = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
        var assignedStaff = await staffRepository.FirstOrDefaultAsync(x => x.Id == model.staffid);
        var lastCallRef = await GetLastCallRef();

        var createdByName = staff?.fullname.Trim() ?? "admin";
        var assignedStaffName = assignedStaff?.fullname.Trim() ?? "unknown";
        var minDateTime = new DateTime(1900, 1, 1);

        PopulateCallOffFields(
            callOff,
            model,
            lastCallRef,
            createdByName,
            assignedStaffName,
            minDateTime
        );

        if (AbpSession.TenantId != null)
        {
            callOff.TenantId = (int)AbpSession.TenantId;
        }

        await SaveCallOffAsync(callOff);

        var (startDateTime, endDateTime) = CalculateTaskDates(callOff);

        return MapToCallOffDto(callOff, startDateTime, endDateTime);
    }

    private static void PopulateCallOffFields(
        CallOff callOff,
        CalloffDto model,
        int lastCallRef,
        string createdByName,
        string assignedStaffName,
        DateTime minDateTime
    )
    {
        callOff.status = model.status;
        callOff.typeid = model.typeid;
        callOff.AM = model.AM;
        callOff.staffid = model.staffid;
        callOff.callref = lastCallRef + 1;
        callOff.staff = assignedStaffName;
        callOff.created_by = createdByName;
        callOff.duration = model.duration;
        callOff.date_created = DateTime.Now;
        callOff.start_time = model.start_time;
        callOff.datecomplete = EnsureValidDate(model.datecomplete, minDateTime);
        callOff.datescheduled = EnsureValidDate(model.datescheduled, minDateTime);
        callOff.datescheduledend = EnsureValidDate(model.datescheduledend, minDateTime);
        callOff.ftc_datescheduled = EnsureValidDate(model.ftc_datescheduled, minDateTime);
    }

    private async Task SaveCallOffAsync(CallOff callOff)
    {
        try
        {
            await callOffRepository.InsertAsync(callOff);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw new Exception("Error creating CallOff", ex);
        }
    }

    private (DateTime startDateTime, DateTime endDateTime) CalculateTaskDates(CallOff callOff)
    {
        const int totalWorkingMinutes = 10 * 60;
        TimeSpan workingStartTime = new(8, 0, 0);
        int taskDurationMinutes = (int)(callOff.duration / 100.0 * totalWorkingMinutes);

        DateTime startDateTime = callOff.datescheduled.Date.Add(workingStartTime);
        DateTime endDateTime = startDateTime.AddMinutes(taskDurationMinutes);

        return (startDateTime, endDateTime);
    }

    private static CalloffDto MapToCallOffDto(
        CallOff callOff,
        DateTime startDateTime,
        DateTime endDateTime
    )
    {
        return new CalloffDto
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
            plot_description = callOff.plot_description?.Trim(),
            Text = GetDescriptionForTasks(callOff, string.Empty),
        };
    }

    private static DateTime EnsureValidDate(DateTime inputDate, DateTime minDate) =>
        inputDate < minDate ? minDate : inputDate;

    #region Update CallOff Status
    public async Task UpdateCallOffStatus(CompleteParams parameters)
    {
        try
        {
            var customer = await vCallOffRepository.FirstOrDefaultAsync(x =>
                x.CallRef == parameters.CallRef
            );
            var staff = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
            var createdByName = staff?.fullname.Trim() ?? "admin";

            var callOffs = await GetCallOffsByCallRef(parameters.CallRef);
            if (callOffs.Count == 0)
                return;

            await UpdateCallOffsStatus(callOffs, parameters);

            if (IsStatusCompleted(parameters))
            {
                await UpdateSiteStatus(callOffs[0].siteid, SiteStatus.Active);
            }

            var plotServices = await GetPlotServicesByCallRef(parameters.CallRef);
            if (parameters.SelectedServices != null && parameters.SelectedServices.Count != 0)
            {
                await UpdateSelectedServices(plotServices, parameters.SelectedServices);
                await CreateNewCallOffForNotSelectedServices(
                    plotServices,
                    parameters,
                    createdByName,
                    callOffs[0]
                );
            }
            else
            {
                await UpdatePlotServicesStatus(plotServices, parameters.NewStatus);
            }

            await AddAuditEntry(
                parameters,
                callOffs[0],
                customer,
                createdByName,
                plotServices.FirstOrDefault()
            );
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException(
                $"Error when changing status for callRef {parameters.CallRef}",
                ex.Message
            );
        }
    }

    private async Task<List<CallOff>> GetCallOffsByCallRef(int callRef)
    {
        return await callOffRepository.GetAll().Where(x => x.callref == callRef).ToListAsync();
    }

    private async Task<List<Plot_service>> GetPlotServicesByCallRef(int callRef)
    {
        return await plot_serviceRepository.GetAll().Where(x => x.callref == callRef).ToListAsync();
    }

    private async Task UpdateCallOffsStatus(
        IEnumerable<CallOff> callOffs,
        CompleteParams completeParams
    )
    {
        foreach (var callOff in callOffs)
        {
            callOff.status = completeParams.NewStatus;
            if (IsStatusCompleted(completeParams))
            {
                callOff.datecomplete = completeParams.DateComplete.Value;
            }
            await callOffRepository.UpdateAsync(callOff);
        }
    }

    private static bool IsStatusCompleted(CompleteParams completeParams) =>
        completeParams.NewStatus == (int)CallOffStatus.Completed
        && completeParams.DateComplete != null;

    private async Task UpdateSiteStatus(int siteId, SiteStatus status)
    {
        var site = await siteRepository.FirstOrDefaultAsync(x => x.id == siteId);
        if (site != null)
        {
            site.status = (int)status;
            await siteRepository.UpdateAsync(site);
        }
    }

    private async Task UpdateSelectedServices(
        IEnumerable<Plot_service> plotServices,
        IEnumerable<SelectedServiceDto> selectedServices
    )
    {
        selectedServices = selectedServices.Where(x => x.Status != 11).ToList();
        foreach (var selectionService in selectedServices)
        {
            var plotService = plotServices.FirstOrDefault(x => x.Id == selectionService.Id);
            if (plotService != null)
            {
                plotService.qty = selectionService.DoneQty;
                plotService.status = selectionService.Status;
                plotService.price = plotService.unit_cost * selectionService.DoneQty;
                await plot_serviceRepository.UpdateAsync(plotService);
            }
        }
    }

    private async Task CreateNewCallOffForNotSelectedServices(
        IEnumerable<Plot_service> plotServices,
        CompleteParams completeParams,
        string createdByName,
        CallOff originalCallOff
    )
    {
        // Step 1: Filter not selected services
        var notSelectedServices = plotServices
            .Where(x => !completeParams.SelectedServices.Select(y => y.Id).Contains(x.Id))
            .ToList();

        // Step 2: Clone the not selected services before updating their values
        var notSelectedServicesClone = notSelectedServices
            .Select(service => new Plot_service
            {
                Id = service.Id,
                callref = service.callref,
                qty = service.qty,
                price = service.price,
                status = service.status,
                unit_cost = service.unit_cost,
                assigned = service.assigned,
                assignedid = service.assignedid,
                calloffid_remove = service.calloffid_remove,
                completed = service.completed,
                deleted = service.deleted,
                duplicated = service.duplicated,
                houseID = service.houseID,
                inisitals = service.inisitals,
                jobid = service.jobid,
                last_update = service.last_update,
                permetre = service.permetre,
                plotid = service.plotid,
                priority = service.priority,
                qty_complete = service.qty_complete,
                scheduled = service.scheduled,
                sell = service.sell,
                serviceID = service.serviceID,
                service_name = service.service_name,
                siteid = service.siteid,
                TenantId = service.TenantId,
                time = service.time,
            })
            .ToList();

        // Step 3: Update the original services
        foreach (var service in notSelectedServices)
        {
            service.qty = 0;
            service.price = 0;
            service.status = 11;
            await plot_serviceRepository.UpdateAsync(service);
        }

        // Step 4: Create a new call-off if there are services to add
        if (notSelectedServicesClone.Count != 0)
        {
            var lastCallRef = await GetLastCallRef();
            var newCallOff = CreateNewCallOff(
                notSelectedServicesClone,
                createdByName,
                originalCallOff,
                lastCallRef
            );
            await callOffRepository.InsertAsync(newCallOff);

            // Step 5: Insert cloned services into the new call-off
            foreach (var service in notSelectedServicesClone)
            {
                service.qty -= completeParams
                    .SelectedServices.FirstOrDefault(x => x.Id == service.Id)
                    .DoneQty;
                service.price = service.unit_cost * service.qty;
                service.callref = newCallOff.callref;
                service.Id = 0;
                await plot_serviceRepository.InsertAsync(service);
            }
        }
    }

    private async Task<int> GetLastCallRef()
    {
        await semaphoreSlim.WaitAsync();
        try
        {
            return await callOffRepository
                .GetAll()
                .OrderByDescending(x => x.callref)
                .Select(x => x.callref)
                .FirstOrDefaultAsync();
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException($"this Exception {ex.Message} when get las CallRef");
        }
        finally
        {
            semaphoreSlim.Release();
        }
    }

    private CallOff CreateNewCallOff(
        List<Plot_service> notSelectedServices,
        string createdByName,
        CallOff originalCallOff,
        int lastCallRef
    ) =>
        new()
        {
            callref = lastCallRef + 1,
            plot_description = string.Empty,
            status = (int)CallOffStatus.PartAssigned,
            siteid = originalCallOff.siteid,
            service_description = $"Created from CallOff {originalCallOff.callref}",
            duration = originalCallOff.duration,
            sitetext = originalCallOff.sitetext,
            typeid = (int)CallOffType.SnagCallOff,
            totalprice = notSelectedServices.Sum(x => x.price),
            created_by = createdByName,
            requested_by = "   ",
            staff = "  ",
            datecomplete = new DateTime(1900, 1, 1),
            datescheduled = new DateTime(1900, 1, 1),
            datescheduledend = new DateTime(1900, 1, 1),
            ftc_datescheduled = new DateTime(1900, 1, 1),
            date_created = DateTime.Now,
            TenantId = AbpSession?.TenantId ?? 1,
        };

    private async Task UpdatePlotServicesStatus(IEnumerable<Plot_service> plotServices, int status)
    {
        foreach (var plotService in plotServices)
        {
            plotService.status = status;
            await plot_serviceRepository.UpdateAsync(plotService);
        }
    }

    private async Task AddAuditEntry(
        CompleteParams completeParams,
        CallOff callOff,
        VCalloff vCallOff,
        string createdByName,
        Plot_service plotService
    )
    {
        var auditEntry = new Audit
        {
            callref = completeParams.CallRef,
            date = DateTime.Now,
            fullname = createdByName,
            type = callOff.typeid,
            siteid = callOff.siteid,
            staffid = (int)AbpSession.UserId,
            plotid = plotService?.Id ?? 0,
            customerid = vCallOff?.CustomerId ?? 0,
            description = GetAuditDescription(completeParams),
        };
        await auditRepository.InsertAsync(auditEntry);
    }

    private static string GetAuditDescription(CompleteParams completeParams)
    {
        return (CallOffStatus)completeParams.NewStatus switch
        {
            CallOffStatus.Assigned => $"Assigned CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.Complete => $"Complete CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.Completed =>
                $"Complete CALLOFF Ref: {completeParams.CallRef} on {completeParams.DateComplete}",
            CallOffStatus.UnAssigned => $"UnAssigned CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.PartComplete => $"PartComplete CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.PartAssigned => $"PartAssigned CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.UnAssignedPart => $"UnAssignedPart CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.unConfirmed => $"unConfirmed CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.Confirmed => $"Confirmed CALLOFF Ref: {completeParams.CallRef}",
            _ => $"{completeParams.NewStatus} CALLOFF Ref: {completeParams.CallRef}",
        };
    }
    #endregion

    #endregion
}
