using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using Abp.UI;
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
using KDScheduler.VCallOff;
using KDScheduler.VCallOffService;
using KDScheduler.VScheduleCustomer;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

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
    IRepository<CallOffService> callOffServiceStaff_holidayRepository
) : KDSchedulerAppServiceBase, ICallOffAppService
{
    private static ConcurrentDictionary<int, string> _customerCache = new();
    private static ConcurrentDictionary<bool, List<CallOff>> _callOffCache = new();

    public virtual async Task<PagedResultDto<GetCalloffForViewDto>> GetAll(GetAllCalloffInput input)
    {
        var filteredCalloff = ApplyFilters(callOffRepository.GetAll(), input);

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
        var calloff = await callOffRepository.FirstOrDefaultAsync(input.Id);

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
            var auditModel = new Audit
            {
                siteid = callOff.siteid,
                plotid = 0,
                customerid = customer is not null ? customer.CustomerId ?? 0 : 0,
                callref = callOff.callref,
                description = $"Deleted CALLOFF Ref: {callOff.callref} Against {staff}",
                type = 1,
                fullname = callOff.created_by,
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
                var auditModel = new Audit
                {
                    type = 1,
                    plotid = 0,
                    staffid = staffId,
                    date = DateTime.Now,
                    fulldescription = null,
                    siteid = callOff.siteid,
                    callref = callOff.callref,
                    fullname = callOff.created_by.Trim(),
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

    [AbpAuthorize(AppPermissions.Pages_Calloff_Create)]
    public async Task<CalloffDto> CreateNewCallOff(CalloffDto model)
    {
        var callOff = ObjectMapper.Map<CallOff>(model);
        var allStaff = await staffRepository.GetAll().ToListAsync();
        var lastCallRef = await callOffRepository
            .GetAll()
            .OrderByDescending(x => x.callref)
            .Select(x => x.callref)
            .FirstOrDefaultAsync();

        var createdByName = GetStaffName(allStaff, AbpSession.UserId) ?? "admin";
        var assignedStaffName = GetStaffName(allStaff, model.staffid) ?? "unknown";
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

    private static string GetStaffName(IEnumerable<Staff> allStaff, long? staffId)
    {
        return allStaff.FirstOrDefault(x => x.Id == staffId)?.fullname?.Trim();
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

    //------------------------------------- new Queries -------------------------------------

    public async Task<List<VCalloffDto>> GetOutstandingCallOffs()
    {
        var vCallOffQuery = await vCallOffRepository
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
            .ToListAsync();

        var callOffQuery = await callOffRepository
            .GetAll()
            .AsNoTracking()
            .Where(callOff =>
                callOff.deleted == 0
                && callOff.next_available
                && callOff.ftc_status == 0
                && callOff.status < 7
            )
            .OrderBy(callOff => callOff.callref)
            .Select(callOff => new VCalloffDto
            {
                Id = callOff.Id,
                AM = callOff.AM,
                Notes = callOff.notes,
                SiteId = callOff.siteid,
                Status = callOff.status,
                TypeId = callOff.typeid,
                CallRef = callOff.callref,
                SiteText = callOff.sitetext.Trim(),
                CreatedBy = callOff.created_by.Trim(),
                DateScheduled = callOff.datescheduled.AddHours(9),
                PlotDescription = callOff.plot_description.Trim(),
                ServiceDescription = callOff.service_description.Trim(),
                CallDesc = callOff.callref + "-" + callOff.sitetext.Trim(),
                EndDate = callOff
                    .datescheduled.AddHours(9)
                    .AddMinutes(callOff.start_time)
                    .AddMinutes(callOff.duration / 100.0 * 480),
                Staff = callOff.staff,
                StartTime = callOff.start_time,
            })
            .ToListAsync();

        var combinedResults = vCallOffQuery.Concat(callOffQuery).ToList();

        return combinedResults;
    }

    public async Task<List<VCalloffDto>> GetCancellationCallOffs()
    {
        var query = await callOffRepository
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
        var bankHoliday = await staff_bankHolidayRepository
            .GetAll()
            .Where(x =>
                x.fromdate.Date <= endDate.Date
                && x.todate.Date >= startDate.Date
                && x.deleted == false
            )
            .ToListAsync();

        var staffHoliday = await staff_holidayRepository
            .GetAll()
            .Where(x =>
                x.fromdate.Date <= endDate.Date
                && x.todate.Date >= startDate.Date
                && x.deleted == false
            )
            .ToListAsync();

        var callOffs = await callOffRepository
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
                    ftc_status = callOff.ftc_status,
                    created_by = callOff.created_by,
                    totalprice = callOff.totalprice,
                    notesprice = callOff.notesprice,
                    datescheduled = callOff.datescheduled,
                    requested_by = callOff.requested_by,
                    job_notes = callOff.job_notes?.Trim(),
                    index_staff_qty = callOff.index_staff_qty,
                    hide_site_notes = callOff.hide_site_notes,
                    hide_spec_notes = callOff.hide_spec_notes,
                    next_available = callOff.next_available,
                    plot_description = callOff.plot_description.Trim(),
                    Text = GetDescriptionForTasks(callOff, description),
                    service_description = callOff.service_description.Trim(),
                }
            );
        }

        return result;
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
        return await callOffServiceStaff_holidayRepository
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

    public async Task UpdateCallOffSchedule(CalloffDto model)
    {
        try
        {
            var callOff = await callOffRepository.FirstOrDefaultAsync(x => x.Id == model.Id);
            if (callOff != null)
            {
                callOff.status = model.status;
                await callOffRepository.UpdateAsync(callOff);
            }

            // 2. Update PlotService table
            var plotService = await plot_serviceRepository.FirstOrDefaultAsync(ps =>
                ps.callref == callOff.callref
            );
            if (plotService != null)
            {
                plotService.status = model.status;
                plotService.assigned = model.staff;
                plotService.assignedid = model.staffid;
                plotService.scheduled = model.datescheduled;
                await plot_serviceRepository.UpdateAsync(plotService);
            }

            // 3. Insert into Audit table
            var customer = await vCallOffRepository.FirstOrDefaultAsync(x =>
                x.CallRef == callOff.callref
            );
            var allStaff = await staffRepository.GetAll().ToListAsync();
            var createdByName = GetStaffName(allStaff, AbpSession.UserId) ?? "admin";
            var auditEntry = new Audit
            {
                date = DateTime.Now,
                type = callOff.typeid,
                fulldescription = null,
                plotid = plotService is not null ? plotService.Id : 0,
                siteid = callOff.siteid,
                staffid = callOff.staffid,
                callref = callOff.callref,
                fullname = createdByName,
                customerid = customer is not null ? customer.CustomerId ?? 0 : 0,
                description =
                    $"Assigned CALLOFF Ref: {callOff.callref} To {callOff.staff} On {callOff.datescheduled}",
            };
            await auditRepository.InsertAsync(auditEntry);

            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw new Exception("Error updating job scheduler", ex);
        }
    }

    public async Task UpdateSnagCallOff(CalloffDto model)
    {
        var callOff = await callOffRepository.FirstOrDefaultAsync(c =>
            c.callref == model.callref && c.callref > 0
        );

        if (callOff != null)
        {
            var changes = new List<string>();
            var updatedColumns = new List<string>();

            if (callOff.requested_by.Trim() != model.requested_by)
                updatedColumns.Add(nameof(model.requested_by));

            if (callOff.datescheduled != model.datescheduled)
                updatedColumns.Add(nameof(model.datescheduled));

            if (callOff.service_description.Trim() != model.service_description)
                updatedColumns.Add(nameof(model.service_description));

            if (callOff.notesprice != model.notesprice)
                updatedColumns.Add(nameof(model.notesprice));

            if (callOff.totalprice != model.totalprice)
                updatedColumns.Add(nameof(model.totalprice));

            if (callOff.hide_site_notes != model.hide_site_notes)
                updatedColumns.Add(nameof(model.hide_site_notes));

            if (callOff.hide_spec_notes != model.hide_spec_notes)
                updatedColumns.Add(nameof(model.hide_spec_notes));

            if (callOff.job_notes.Trim() != model.job_notes)
                updatedColumns.Add(nameof(model.job_notes));

            if (callOff.typeid != model.typeid)
                updatedColumns.Add(nameof(model.typeid));

            if (callOff.plot_description.Trim() != model.plot_description)
                updatedColumns.Add(nameof(model.plot_description));

            if (callOff.sitetext.Trim() != model.sitetext)
                updatedColumns.Add(nameof(model.sitetext));

            if (callOff.job_notes?.Trim() != model.job_notes)
                updatedColumns.Add(nameof(model.notes));

            if (callOff.duration != model.duration)
                updatedColumns.Add(nameof(model.duration));

            if (callOff.index_staff_qty != model.index_staff_qty)
                updatedColumns.Add(nameof(model.index_staff_qty));

            if (callOff.status != model.status)
                updatedColumns.Add(nameof(model.status));

            if (callOff.next_available != model.next_available)
                updatedColumns.Add(nameof(model.next_available));

            TrackChanges(callOff, model, changes, updatedColumns);

            if (callOff.status != model.status)
                callOff.status = model.status;

            if (callOff.typeid != model.typeid)
                callOff.typeid = model.typeid;

            if (callOff.duration != model.duration)
                callOff.duration = model.duration;

            if (callOff.sitetext.Trim() != model.sitetext)
                callOff.sitetext = model.sitetext;

            if (callOff.job_notes.Trim() != model.job_notes)
                callOff.job_notes = model.job_notes;

            if (callOff.notesprice != model.notesprice)
                callOff.notesprice = model.notesprice;

            if (callOff.totalprice != model.totalprice)
                callOff.totalprice = model.totalprice;

            if (callOff.requested_by.Trim() != model.requested_by)
                callOff.requested_by = model.requested_by;

            if (callOff.datescheduled != model.datescheduled)
                callOff.datescheduled = model.datescheduled;

            if (callOff.next_available != model.next_available)
                callOff.next_available = model.next_available;

            if (callOff.index_staff_qty != model.index_staff_qty)
                callOff.index_staff_qty = model.index_staff_qty;

            if (callOff.hide_site_notes != model.hide_site_notes)
                callOff.hide_site_notes = model.hide_site_notes;

            if (callOff.hide_spec_notes != model.hide_spec_notes)
                callOff.hide_spec_notes = model.hide_spec_notes;

            if (callOff.job_notes.Trim() != model.job_notes)
                callOff.plot_description = model.plot_description;

            if (callOff.service_description.Trim() != model.service_description)
                callOff.service_description = model.service_description;
            await callOffRepository.UpdateAsync(callOff);

            var plot = await plot_serviceRepository.FirstOrDefaultAsync(x =>
                x.callref == model.callref
            );
            var customer = await vCallOffRepository.FirstOrDefaultAsync(x =>
                x.CallRef == model.callref
            );
            var allStaff = await staffRepository.GetAll().ToListAsync();
            var createdByName = GetStaffName(allStaff, AbpSession.UserId) ?? "admin";
            var auditEntry = new Audit
            {
                siteid = callOff.siteid,
                plotid = plot?.plotid ?? 0,
                customerid = customer?.CustomerId ?? 0,
                callref = model.callref,
                description = $"Edit Snag: {callOff.callref}",
                type = model.typeid,
                fullname = createdByName,
                staffid = callOff.staffid,
                date = DateTime.Now,
                fulldescription = string.Join(Environment.NewLine, changes),
            };

            await auditRepository.InsertAsync(auditEntry);
        }

        // Delete unnecessary callOff
        var callOffToDelete = await callOffRepository.FirstOrDefaultAsync(c =>
            c.index_staff_number > c.index_staff_qty && c.callref == model.callref && c.callref > 0
        );
        if (callOffToDelete != null)
        {
            await callOffRepository.DeleteAsync(callOffToDelete);
        }

        try
        {
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw;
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
}
