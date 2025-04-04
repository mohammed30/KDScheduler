using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Dynamic;
using System.IO;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.EntityFrameworkCore.Repositories;
using Abp.UI;
using iText.IO.Font.Constants;
using iText.Kernel.Colors;
using iText.Kernel.Font;
using iText.Kernel.Geom;
using iText.Kernel.Pdf;
using iText.Kernel.Pdf.Canvas;
using iText.Kernel.Pdf.Canvas.Draw;
using iText.Layout;
using iText.Layout.Element;
using iText.Layout.Properties;
using KDScheduler.Audits;
using KDScheduler.Authorization;
using KDScheduler.CallOff_Report;
using KDScheduler.Calloffs;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.CalloffServiceDeleted;
using KDScheduler.CallOffServicePath;
using KDScheduler.CallOffSnags;
using KDScheduler.Colour;
using KDScheduler.Plot_colour;
using KDScheduler.Plot_service_deleteds;
using KDScheduler.Plot_services;
using KDScheduler.Plots;
using KDScheduler.Plots.Dtos;
using KDScheduler.Reminder;
using KDScheduler.Site_Contacts;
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

namespace KDScheduler.CallOffs;

[AbpAuthorize(AppPermissions.Pages_Calloff)]
public class CallOffAppService(
    IRepository<Site> siteRepository,
    IRepository<Plot> plotRepository,
    IRepository<Staff> staffRepository,
    IRepository<Audit> auditRepository,
    IRepository<Colours> colorsRepository,
    IRepository<CallOff> callOffRepository,
    IRepository<VCalloff> vCallOffRepository,
    IRepository<Reminders> reminderRepository,
    IRepository<VSiteNotes> VSiteNotesRepository,
    IRepository<CallOffPlot> CallOffPlotRepository,
    IRepository<Plot_colours> plotColorsRepository,
    IRepository<Plot_service> plot_serviceRepository,
    IRepository<Site_Contact> Site_ContactRepository,
    IRepository<Staff_holiday> staff_holidayRepository,
    IRepository<CallOffReport> CallOffReportRepository,
    IRepository<CallOffAndSnags> CallOffSnagsRepository,
    IRepository<CallOffService> callOffServiceRepository,
    IRepository<VCalloffService> vCallOffServiceRepository,
    IRepository<Staff_bankholiday> staff_bankHolidayRepository,
    IRepository<VscheduleCustomer> vScheduleCustomerRepository,
    IRepository<Plot_service_deleted> plotServiceDeletedRepository,
    IRepository<VCalloffServiceDeleted> VCallOffServiceDeletedRepository
) : KDSchedulerAppServiceBase, ICallOffAppService
{
    private readonly SemaphoreSlim semaphoreSlim = new(1);
    private static readonly ConcurrentDictionary<int, string> _customerCache = new();
    private static readonly ConcurrentDictionary<bool, List<CallOff>> _callOffCache = new();

    #region Queries

    #region Get Call Off In Period

    public async Task<List<CalloffDto>> GetAllCallOffsByDateRange(DateTime start, DateTime endDate)
    {
        var OriginalCallOffs = await GetCallOffsByQuery(start, endDate, isPrimary: true);
        var GhostsCallOffs = await GetCallOffsByQuery(start, endDate, isPrimary: false);

        foreach (var callOff in GhostsCallOffs)
            callOff.IsGhost = true;

        return [.. OriginalCallOffs, .. GhostsCallOffs];
    }

    private async Task<List<CalloffDto>> GetCallOffsByQuery(
        DateTime start,
        DateTime endDate,
        bool isPrimary
    )
    {
        var callOffs = await QueryCallOffs(start, endDate, isPrimary);
        var bankHolidays = await GetBankHolidays(start, endDate);
        var staffHolidays = await GetStaffHolidays(start, endDate);

        var result = new List<CalloffDto>();
        const int totalMinutesOfDay = 10 * 60;
        var defaultStartTime = new TimeSpan(8, 0, 0);
        foreach (var callOff in callOffs)
        {
            var duration = isPrimary ? callOff.duration : callOff.ftc_duration;
            var dateScheduled = isPrimary ? callOff.datescheduled : callOff.ftc_datescheduled;
            var start_time = isPrimary ? callOff.start_time : callOff.ftc_start_time;

            int totalTaskDurationInMinutes = (int)(totalMinutesOfDay * (callOff.duration / 100.0));
            DateTime currentStartDateTime =
                dateScheduled.Date + defaultStartTime + TimeSpan.FromMinutes(start_time * 10);

            List<(CallOff callOff, DateTime endDatetime)> crossSlotCallOff = [];
            DateTime endDateTime = new();
            while (totalTaskDurationInMinutes > 0)
            {
                int currentDayAvailableMinutes =
                    totalMinutesOfDay
                    - (int)(currentStartDateTime.TimeOfDay - defaultStartTime).TotalMinutes;

                if (totalTaskDurationInMinutes <= currentDayAvailableMinutes)
                {
                    endDateTime = currentStartDateTime.AddMinutes(totalTaskDurationInMinutes);
                    if (crossSlotCallOff.Count == 0)
                        result.Add(
                            await CreateCallOffDto(
                                callOff,
                                currentStartDateTime,
                                endDateTime,
                                bankHolidays,
                                staffHolidays
                            )
                        );
                    crossSlotCallOff.Add((callOff, endDateTime));
                    break;
                }

                var endOfDay =
                    currentStartDateTime.Date + defaultStartTime + TimeSpan.FromMinutes(10 * 60);
                if (crossSlotCallOff.Count == 0)
                    result.Add(
                        await CreateCallOffDto(
                            callOff,
                            currentStartDateTime,
                            endOfDay,
                            bankHolidays,
                            staffHolidays
                        )
                    );

                totalTaskDurationInMinutes -= currentDayAvailableMinutes;
                currentStartDateTime = endOfDay.Date.AddDays(1) + new TimeSpan(8, 0, 0);
                crossSlotCallOff.Add((callOff, endDateTime));
            }

            if (crossSlotCallOff.Count > 1)
            {
                var callOfUpdated = result.FirstOrDefault(x =>
                    x.Id == crossSlotCallOff[0].callOff.Id
                );
                if (callOfUpdated is not null)
                {
                    callOfUpdated.EndDate = crossSlotCallOff[^1].endDatetime;
                }
            }
        }

        return result;
    }

    private async Task<List<CallOff>> QueryCallOffs(
        DateTime startDate,
        DateTime endDate,
        bool isPrimary
    )
    {
        if (isPrimary)
        {
            return await callOffRepository
                .GetAll()
                .Where(c =>
                    c.datescheduled.AddMinutes((c.duration + c.start_time) / 100) >= startDate
                    && c.datescheduled <= endDate
                    && c.deleted == 0
                    && c.status > 5
                    && c.staffid > 0
                )
                .OrderByDescending(c => c.Id)
                .ToListAsync();
        }
        else
        {
            return await callOffRepository
                .GetAll()
                .Where(c =>
                    c.ftc_datescheduled.AddMinutes((c.ftc_duration + c.ftc_start_time) / 100)
                        >= startDate
                    && c.ftc_datescheduled <= endDate
                    && c.deleted == 0
                    && c.ftc_status > 0
                    && c.status < 7
                    && c.ftc_staffid > 0
                    && c.next_available == true
                )
                .OrderBy(c => c.callref)
                .ToListAsync();
        }
    }

    private async Task<List<Staff_bankholiday>> GetBankHolidays(
        DateTime startDate,
        DateTime endDate
    )
    {
        return await staff_bankHolidayRepository
            .GetAll()
            .Where(x =>
                x.fromdate.Date <= endDate.Date && x.todate.Date >= startDate.Date && !x.deleted
            )
            .ToListAsync();
    }

    private async Task<List<Staff_holiday>> GetStaffHolidays(DateTime startDate, DateTime endDate)
    {
        return await staff_holidayRepository
            .GetAll()
            .Where(x =>
                x.fromdate.Date <= endDate.Date && x.todate.Date >= startDate.Date && !x.deleted
            )
            .ToListAsync();
    }

    private async Task<CalloffDto> CreateCallOffDto(
        CallOff callOff,
        DateTime startDateTime,
        DateTime endDateTime,
        List<Staff_bankholiday> bankHolidays,
        List<Staff_holiday> staffHolidays
    )
    {
        var siteAddress = await siteRepository.FirstOrDefaultAsync(site =>
            site.Id == callOff.siteid
        );
        return new()
        {
            Id = callOff.Id,
            IsGhost = false,
            EndDate = endDateTime,
            status = callOff.status,
            typeid = callOff.typeid,
            siteid = callOff.siteid,
            StartDate = startDateTime,
            staffid = callOff.staffid,
            callref = callOff.callref,
            duration = callOff.duration,
            notes = callOff.notes?.Trim(),
            start_time = callOff.start_time,
            note_count = callOff.note_count,
            ftc_status = callOff.ftc_status,
            created_by = callOff.created_by,
            totalprice = callOff.totalprice,
            notesprice = callOff.notesprice,
            sitetext = callOff.sitetext?.Trim(),
            requested_by = callOff.requested_by,
            datescheduled = callOff.datescheduled,
            job_notes = callOff.job_notes?.Trim(),
            next_available = callOff.next_available,
            index_staff_qty = callOff.index_staff_qty,
            hide_site_notes = callOff.hide_site_notes,
            hide_spec_notes = callOff.hide_spec_notes,
            plot_description = callOff.plot_description?.Trim(),
            Text = GetDescriptionForTasks(
                callOff,
                GetHolidayText(callOff, bankHolidays, staffHolidays)
            ),
            service_description = callOff.service_description?.Trim(),
            ftc_datescheduled = callOff.ftc_datescheduled,
            ftc_staffid = callOff.ftc_staffid,
            ftc_start_time = callOff.ftc_start_time,
            ftc_duration = callOff.ftc_duration,
            PostalCode = siteAddress?.site_address_5.Trim() ?? "",
        };
    }

    public async Task<List<Colours>> GetColorsCallOffFromPlotServices(int callRef)
    {
        var plotServices = await plot_serviceRepository
            .GetAll()
            .Where(x => x.callref == callRef)
            .Select(x => x.plotid)
            .Distinct()
            .ToListAsync();

        if (plotServices.Count == 0)
            return null;

        var plotColors = await plotColorsRepository
            .GetAll()
            .Where(x => plotServices.Contains(x.plotid))
            .Select(x => x.Colour_ID)
            .Distinct()
            .ToListAsync();

        if (plotColors.Count == 0)
            return null;

        return await colorsRepository.GetAll().Where(x => plotColors.Contains(x.Id)).ToListAsync();
    }

    #endregion

    #region Export CallOff To Pdf
    public async Task<string> ExportCallOffToPdf(int callOffId)
    {
        using var memoryStream = new MemoryStream();
        var writer = new PdfWriter(memoryStream);
        var pdf = new PdfDocument(writer);

        using (var document = new Document(pdf))
        {
            var styles = new PdfStyles();
            AddReportTitle(document, styles);
            await AddPdfContent(document, callOffId, styles);
            AddPageNumbers(pdf, styles.DefaultFont);
        }

        return Convert.ToBase64String(memoryStream.ToArray());
    }

    private async Task AddPdfContent(Document document, int callOffId, PdfStyles styles)
    {
        var callOff = await vCallOffRepository.FirstOrDefaultAsync(c => c.Id == callOffId);
        if (callOff != null)
        {
            AddCallOffDetails(document, callOff, styles);
            await AddContactInformation(document, callOff.SiteId, styles);
            await AddPlotDetails(document, callOffId, styles);
            AddSiteNotes(document, callOff.NotesSite, styles);
        }
    }

    private class PdfStyles()
    {
        public readonly PdfFont DefaultFont = PdfFontFactory.CreateFont(StandardFonts.HELVETICA);
        public readonly PdfFont BoldFont = PdfFontFactory.CreateFont(StandardFonts.HELVETICA_BOLD);
        public readonly Color HeaderBackground = new DeviceRgb(44, 62, 80);
        public readonly Color HeaderText = ColorConstants.WHITE;
        public readonly Color AlternateRow = new DeviceRgb(245, 245, 245);
    }

    private static void AddReportTitle(Document document, PdfStyles styles)
    {
        document.Add(
            new Paragraph("Call Off Report")
                .SetFont(styles.BoldFont)
                .SetFontSize(20)
                .SetTextAlignment(TextAlignment.CENTER)
                .SetMarginBottom(30)
        );
    }

    private static void AddCallOffDetails(Document document, VCalloff callOff, PdfStyles styles)
    {
        var table = new Table(2).UseAllAvailableWidth();

        table
            .AddHeaderCell(CreateHeaderCell("Field", styles))
            .AddHeaderCell(CreateHeaderCell("Value", styles));

        var details = new Dictionary<string, string>
        {
            ["Work Date:"] = callOff.DateScheduled.ToString("dd/MM/yyyy"),
            ["Company:"] = callOff.Company,
            ["Site:"] = callOff.SiteText,
            ["Address:"] = callOff.SiteAddress1,
        };

        foreach (var (label, value) in details)
        {
            table
                .AddCell(CreateBoldCell(label, styles))
                .AddCell(new Cell().Add(new Paragraph(value)));
        }

        document.Add(table.SetMarginBottom(30));
    }

    private async Task AddContactInformation(Document document, int siteId, PdfStyles styles)
    {
        var contacts = await Site_ContactRepository
            .GetAll()
            .Where(c => c.siteID == siteId && !c.deleted)
            .Select(c => new
            {
                c.FullName,
                c.telephone,
                c.email,
            })
            .ToListAsync();

        if (contacts.Count == 0)
            return;

        AddSectionHeader(document, "Contact Information", styles);

        var table = new Table(3).UseAllAvailableWidth();
        table.AddHeaderCell(CreateHeaderCell("Name", styles));
        table.AddHeaderCell(CreateHeaderCell("Phone", styles));
        table.AddHeaderCell(CreateHeaderCell("Email", styles));

        for (var i = 0; i < contacts.Count; i++)
        {
            var contact = contacts[i];
            var rowColor = GetRowColor(i, styles);

            table.AddCell(CreateDataCell(contact.FullName, rowColor));
            table.AddCell(CreateDataCell(contact.telephone, rowColor));
            table.AddCell(CreateDataCell(contact.email, rowColor));
        }

        document.Add(table.SetMarginBottom(30));
    }

    private async Task AddPlotDetails(Document document, int callOffId, PdfStyles styles)
    {
        var plots = await CallOffReportRepository
            .GetAll()
            .Where(x => x.Id == callOffId)
            .OrderBy(x => x.Priority ?? int.MaxValue)
            .ToListAsync();

        if (plots == null || plots.Count == 0)
            return;

        var allServices = plots
            .Where(p => !string.IsNullOrWhiteSpace(p.ServiceName))
            .Select(p => p.ServiceName.Trim())
            .Distinct()
            .ToList();

        if (allServices.Count == 0)
            return;

        int totalServiceGroups = (int)Math.Ceiling(allServices.Count / 3.0);
        AddSectionHeader(document, "Services Detail", styles);

        for (int i = 0; i < totalServiceGroups; i++)
        {
            var serviceSubset = allServices.Skip(i * 3).Take(3).ToList();

            float[] columnWidths = new float[2 + serviceSubset.Count];
            columnWidths[0] = 1.5f;
            columnWidths[1] = 2f;
            for (int j = 2; j < columnWidths.Length; j++)
            {
                columnWidths[j] = 2f;
            }

            Table plotTable = new Table(
                UnitValue.CreatePercentArray(columnWidths)
            ).UseAllAvailableWidth();

            document.Add(new LineSeparator(new SolidLine()).SetMarginBottom(10));

            // Add Table Headers
            plotTable.AddHeaderCell(CreateHeaderCell("Plot", styles));
            plotTable.AddHeaderCell(CreateHeaderCell("House Type", styles));
            foreach (var service in serviceSubset)
            {
                plotTable.AddHeaderCell(CreateHeaderCell(service, styles));
            }

            // Group plots
            var groupedPlots = plots
                .Where(p =>
                    !string.IsNullOrWhiteSpace(p.PlotRef) && !string.IsNullOrWhiteSpace(p.HouseName)
                ) // Ensure valid data
                .GroupBy(p => new { PlotRef = p.PlotRef.Trim(), HouseName = p.HouseName.Trim() })
                .ToList();

            if (groupedPlots.Count == 0)
                continue;

            int rowIndex = 0;
            foreach (var group in groupedPlots)
            {
                var plot = group.Key;
                var rowColor = GetRowColor(rowIndex++, styles);

                plotTable.AddCell(CreateDataCell(plot.PlotRef, rowColor));
                plotTable.AddCell(CreateDataCell(plot.HouseName, rowColor));

                foreach (var service in serviceSubset)
                {
                    var serviceData =
                        group
                            .Where(p => p.ServiceName?.Trim() == service)
                            .Select(p =>
                                $"{(p.UnitCost ?? 0) * (p.Qty ?? 0)} - {(p.Qty ?? 0)} M" // Avoid null values
                            )
                            .FirstOrDefault() ?? "-";

                    plotTable.AddCell(CreateDataCell(serviceData, rowColor));
                }
            }

            document.Add(plotTable.SetMarginBottom(10));
            document.Add(new LineSeparator(new SolidLine()).SetMarginTop(10));
        }
    }

    private static void AddSiteNotes(Document document, string NotesSite, PdfStyles styles)
    {
        if (!string.IsNullOrWhiteSpace(NotesSite))
        {
            var siteNoteParagraph = new Paragraph(NotesSite)
                .SetFont(styles.DefaultFont)
                .SetFontSize(10)
                .SetKeepTogether(true);

            //document.Add(new AreaBreak(AreaBreakType.NEXT_PAGE));
            document.Add(new Paragraph("\n").SetMarginTop(20));
            AddSectionHeader(document, "Site Note:", styles);
            document.Add(siteNoteParagraph);
        }
    }

    private static Cell CreateHeaderCell(string text, PdfStyles styles)
    {
        return new Cell()
            .Add(new Paragraph(text).SetFont(styles.BoldFont))
            .SetBackgroundColor(styles.HeaderBackground)
            .SetFontColor(styles.HeaderText);
    }

    private static Cell CreateBoldCell(string text, PdfStyles styles) =>
        new Cell().Add(new Paragraph(text).SetFont(styles.BoldFont));

    private static Cell CreateDataCell(string text, Color backgroundColor) =>
        new Cell().Add(new Paragraph(text)).SetBackgroundColor(backgroundColor);

    private static Color GetRowColor(int index, PdfStyles styles) =>
        index % 2 == 0 ? styles.AlternateRow : ColorConstants.WHITE;

    private static void AddSectionHeader(Document document, string text, PdfStyles styles) =>
        document.Add(
            new Paragraph(text).SetFont(styles.BoldFont).SetFontSize(14).SetMarginBottom(10)
        );

    private static void AddPageNumbers(PdfDocument pdf, PdfFont font)
    {
        int totalPages = pdf.GetNumberOfPages();
        if (totalPages == 0)
        {
            Console.WriteLine("PDF has no pages.");
            return;
        }

        for (int i = 1; i <= totalPages; i++)
        {
            try
            {
                PdfPage page = pdf.GetPage(i);

                if (page == null)
                {
                    Console.WriteLine($"Page {i} is null. Skipping.");
                    continue;
                }

                // Catch any null or invalid media box before accessing page size
                Rectangle mediaBox;
                try
                {
                    mediaBox = page.GetMediaBox();
                    if (mediaBox == null)
                    {
                        Console.WriteLine($"Page {i} has no media box. Setting to A4.");
                        page.SetMediaBox(PageSize.A4);
                    }
                }
                catch
                {
                    Console.WriteLine($"Error accessing media box on page {i}. Setting to A4.");
                    page.SetMediaBox(PageSize.A4);
                }

                Rectangle pageSize = page.GetPageSize(); // Safe now

                PdfCanvas pdfCanvas = new PdfCanvas(page.NewContentStreamBefore(), page.GetResources(), pdf);
                Canvas canvas = new Canvas(pdfCanvas, pageSize);

                canvas.ShowTextAligned(
                    new Paragraph($"Page {i} of {totalPages}")
                        .SetFont(font)
                        .SetFontSize(10),
                    pageSize.GetWidth() - 60,
                    30,
                    TextAlignment.RIGHT
                );

                canvas.Close();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error processing page {i}: {ex.Message}");
                continue;
            }
        }
    }


    //private static void AddPageNumbers(PdfDocument pdf, PdfFont font)
    //{
    //    var totalPages = pdf.GetNumberOfPages();

    //    if (totalPages == 0)
    //        return;

    //    for (var i = 1; i <= totalPages; i++)
    //    {
    //        var page = pdf.GetPage(i);
    //        //if (page == null)
    //        //    continue;
    //        if (page == null)
    //        {
    //            Console.WriteLine($"Page {i} is null. Skipping.");
    //            continue;
    //        }
    //        var pageSize = page.GetPageSize();
    //        var canvas = new Canvas(page, pageSize);

    //        canvas.ShowTextAligned(
    //            new Paragraph($"Page {i} of {totalPages}").SetFont(font).SetFontSize(10),
    //            pageSize.GetWidth() - 60,
    //            30,
    //            i,
    //            TextAlignment.RIGHT,
    //            VerticalAlignment.BOTTOM,
    //            0
    //        );

    //        canvas.Close();
    //    }
    //}
    #endregion

    public async Task<List<CalloffDto>> GetAvailableSnags(int siteId)
    {
        var SnagsOnPlot = await CallOffPlotRepository
            .GetAll()
            .Select(x => x.CallOffId)
            .ToListAsync();
        var SnagsCallOff = await CallOffSnagsRepository
            .GetAll()
            .Select(x => x.SnagCallOffId)
            .ToListAsync();
        int[] SnagsType = [(int)CallOffType.Snag, (int)CallOffType.SnagExtra];

        var SnagsCallOffsNotAssigned = await callOffRepository
            .GetAll()
            .Where(c =>
                c.deleted == 0
                && c.siteid == siteId
                && SnagsType.Contains(c.typeid)
                && !SnagsOnPlot.Contains(c.Id)
                && !SnagsCallOff.Contains(c.Id)
            )
            .ToListAsync();
        return ObjectMapper.Map<List<CalloffDto>>(SnagsCallOffsNotAssigned);
    }

    public async Task<List<CalloffDto>> GetOriginalCallOffs(int siteId)
    {
        var SnagsCallOff = await CallOffSnagsRepository
            .GetAll()
            .Select(x => x.OriginalCallOffId)
            .ToListAsync();

        var SnagsCallOffsNotAssigned = await callOffRepository
            .GetAll()
            .Where(c =>
                c.deleted == 0 && c.siteid == siteId && c.typeid == (int)CallOffType.CallOff
            )
            .ToListAsync();

        return ObjectMapper.Map<List<CalloffDto>>(SnagsCallOffsNotAssigned);
    }

    public async Task<int> GetOriginalCallOffId(int snagId)
    {
        var OriginalCallOffId = await CallOffSnagsRepository
            .GetAll()
            .Where(c => c.SnagCallOffId == snagId)
            .Select(x => x.OriginalCallOffId)
            .FirstOrDefaultAsync();

        return OriginalCallOffId;
    }

    public async Task<List<string>> GetPlotForSite(int siteId)
    {
        var plots = await plotRepository
            .GetAll()
            .Where(x => x.siteid == siteId)
            .Select(x => x.plot_ref.Trim())
            .ToListAsync();

        return plots;
    }

    public async Task<List<CalloffDto>> GetAllCallOffsNotAssigned(int siteId)
    {
        var CallOffsNotAssigned = await callOffRepository
            .GetAll()
            .Where(c =>
                c.deleted == 0
                && c.staffid == 0
                && c.siteid == siteId
                && c.typeid == (int)CallOffType.CallOff
            )
            .ToListAsync();

        return ObjectMapper.Map<List<CalloffDto>>(CallOffsNotAssigned);
    }

    public async Task<List<CalloffDto>> GetSnagCallOffs(int callRef, int typeId)
    {
        var isSnagCallOff = typeId == (int)CallOffType.SnagCallOff;

        var snagCallOffIds = await CallOffSnagsRepository
            .GetAll()
            .Where(x => !isSnagCallOff ? x.OriginalCallRef == callRef : x.SnagCallRef == callRef)
            .Select(x => !isSnagCallOff ? x.SnagCallOffId : x.OriginalCallOffId)
            .ToListAsync();

        if (snagCallOffIds.Count == 0)
            return [];

        var snagCallOffs = await callOffRepository
            .GetAll()
            .Where(x => snagCallOffIds.Contains(x.Id))
            .ToListAsync();

        return ObjectMapper.Map<List<CalloffDto>>(snagCallOffs);
    }

    public async Task<DateTime?> GetMaxDateForCallRef(int CallRef)
    {
        var maxDate = await callOffRepository
            .GetAll()
            .Where(x => x.callref == CallRef && x.staffid > 0)
            .Select(x => x.datescheduled)
            .Distinct()
            .ToListAsync();

        if (maxDate.Count != 0)
            return maxDate.Max().Date;

        return null;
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

    public async Task<List<VCalloffDto>> GetOutstandingCallOffs()
    {
        const int totalMinutesOfDay = 10 * 60;
        var startOfDay = new TimeSpan(8, 0, 0);
        var endOfDay = new TimeSpan(18, 0, 0);

        var vCallOffQuery = await vCallOffRepository
            .GetAll()
            .AsNoTracking()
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
                DateScheduled =
                    vCallOff.DateScheduled.Date
                    + startOfDay
                    + TimeSpan.FromMinutes(vCallOff.StartTime * 10),
                ServiceDescription = vCallOff.ServiceDescription.Trim(),
                CallDesc =
                    vCallOff.TypeId == (int)CallOffType.UnAvailable
                        ? vCallOff.CallRef + " - " + "UnAvailable"
                        : vCallOff.CallRef + " - " + vCallOff.SiteText.Trim(),
                EndDate = CalculateEndDate(
                    vCallOff.DateScheduled.Date
                        + startOfDay
                        + TimeSpan.FromMinutes(vCallOff.StartTime * 10),
                    (int)(totalMinutesOfDay * (vCallOff.Duration / 100.0)),
                    startOfDay,
                    endOfDay
                ),
                Staff = vCallOff.Staff,
                Company = vCallOff.Company,
                StartTime = vCallOff.StartTime,
                CustomerId = vCallOff.CustomerId ?? 0,
                Duration = vCallOff.Duration,
            })
            .ToListAsync();

        return vCallOffQuery;
    }

    public async Task<List<VCalloffDto>> GetCancellationCallOffs()
    {
        const int totalMinutesOfDay = 10 * 60;
        var startOfDay = new TimeSpan(8, 0, 0);
        var endOfDay = new TimeSpan(18, 0, 0);

        var query = await callOffRepository
            .GetAll()
            .AsNoTracking()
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
                DateScheduled =
                    callOff.datescheduled.Date
                    + startOfDay
                    + TimeSpan.FromMinutes(callOff.start_time * 10),
                IndexStaffQty = callOff.index_staff_qty,
                PlotDescription = callOff.plot_description.Trim(),
                ServiceDescription = callOff.service_description.Trim(),
                CallDesc = callOff.callref + "-" + callOff.sitetext.Trim(),
                EndDate = CalculateEndDate(
                    callOff.datescheduled.Date
                        + startOfDay
                        + TimeSpan.FromMinutes(callOff.start_time * 10),
                    (int)(totalMinutesOfDay * (callOff.duration / 100.0)),
                    startOfDay,
                    endOfDay
                ),
                Duration = callOff.duration,
            })
            .ToListAsync();

        return query;
    }

    private static DateTime CalculateEndDate(
        DateTime startDateTime,
        int taskDurationMinutes,
        TimeSpan startOfDay,
        TimeSpan endOfDay
    )
    {
        var initialEndDateTime = startDateTime.AddMinutes(taskDurationMinutes);

        if (initialEndDateTime.TimeOfDay > endOfDay)
        {
            var remainingMinutes = (initialEndDateTime.TimeOfDay - endOfDay).TotalMinutes;
            var nextDayStartTime = startDateTime.Date.AddDays(1) + startOfDay;
            return nextDayStartTime.AddMinutes(remainingMinutes);
        }

        return initialEndDateTime;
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

    public async Task<PaginatedResult<CalloffDto>> GetDeletedCallOffsPaginated(
        int page,
        int pageSize,
        bool getDeletedCallOffs,
        string filter = null,
        string sort = null
    )
    {
        if (page < 1)
            throw new UserFriendlyException("Page number must be greater than 0.", nameof(page));
        if (pageSize < 0)
            throw new UserFriendlyException("Page size cannot be negative.", nameof(pageSize));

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
        var result = ObjectMapper.Map<List<CalloffDto>>(data);

        return new PaginatedResult<CalloffDto> { TotalCount = totalCount, Data = result };
    }

    public async Task<List<VCalloffServiceDeleted>> GetServicesDeleted(int callRef)
    {
        var query = await VCallOffServiceDeletedRepository
            .GetAll()
            .Where(x => x.CallRef == callRef)
            .ToListAsync();

        return query;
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

    public async Task<List<VCalloffDto>> GetAllOutStandingCallOffs()
    {
        const int totalMinutesOfDay = 10 * 60;
        var startOfDay = new TimeSpan(8, 0, 0);
        var endOfDay = new TimeSpan(18, 0, 0);

        var callOffs = await vCallOffRepository
            .GetAll()
            .Where(x => x.Status == (int)CallOffStatus.PartAssigned && x.Deleted == 0)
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
                DateScheduled =
                    vCallOff.DateScheduled.Date
                    + startOfDay
                    + TimeSpan.FromMinutes(vCallOff.StartTime * 10),
                ServiceDescription = vCallOff.ServiceDescription.Trim(),
                CallDesc =
                    vCallOff.TypeId == (int)CallOffType.UnAvailable
                        ? vCallOff.CallRef + " - " + "UnAvailable"
                        : vCallOff.CallRef + " - " + vCallOff.SiteText.Trim(),
                EndDate = CalculateEndDate(
                    vCallOff.DateScheduled.Date
                        + startOfDay
                        + TimeSpan.FromMinutes(vCallOff.StartTime * 10),
                    (int)(totalMinutesOfDay * (vCallOff.Duration / 100.0)),
                    startOfDay,
                    endOfDay
                ),
                Staff = vCallOff.Staff,
                Company = vCallOff.Company,
                StartTime = vCallOff.StartTime,
                CustomerId = vCallOff.CustomerId ?? 0,
                Duration = vCallOff.Duration,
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

    #region Update Snag And Meeting CallOff
    [AbpAuthorize(AppPermissions.Pages_Calloff_Edit)]
    public async Task UpdateCallOffResizing(CalloffDto model)
    {
        var callOff = await callOffRepository.FirstOrDefaultAsync(c => c.Id == model.Id);

        if (callOff is null)
            return;

        var changes = new List<string>();
        var updatedColumns = GetUpdatedColumns(callOff, model);
        TrackChanges(callOff, model, changes, updatedColumns);

        if (changes.Count != 0)
        {
            ApplyUpdates(callOff, model, updatedColumns);
            await callOffRepository.UpdateAsync(callOff);

            await DeleteUnnecessaryCallOff(model);
            await CreateAuditEntry(callOff, model, changes);

            await CurrentUnitOfWork.SaveChangesAsync();
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Edit)]
    public async Task UpdateSnagAndMeetingCallOff(int originalCallOffId, CalloffDto model)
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

            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var callOffO = ObjectMapper.Map<CallOff>(model);
        await ProcessPlotAssignments(model.plot_description, model.siteid, callOffO.Id);
        var exists = await CallOffSnagsRepository.FirstOrDefaultAsync(s =>
            s.SnagCallOffId == callOffO.Id
        );
        if (exists is not null && exists.OriginalCallOffId != originalCallOffId)
        {
            var originalCallOff = await callOffRepository.FirstOrDefaultAsync(c =>
                c.Id == originalCallOffId
            );

            await CallOffSnagsRepository.DeleteAsync(exists);

            var logMessage =
                $"Original CallOff updated: Previous Ref [{exists.OriginalCallRef}], New Ref [{originalCallOff?.callref}]";
            await LogAudit(callOffO, logMessage);
        }

        await ProcessSnags(originalCallOffId, callOffO);
        await CurrentUnitOfWork.SaveChangesAsync();
    }

    public async Task RemoveSnagsFromCallOffSnags(int snagId, int originalId)
    {
        var originalCallOff = await callOffRepository.FirstOrDefaultAsync(c => c.Id == originalId);
        var exists = await CallOffSnagsRepository.FirstOrDefaultAsync(s =>
            s.OriginalCallOffId == originalId && s.SnagCallOffId == snagId
        );

        if (exists is not null)
        {
            await CallOffSnagsRepository.DeleteAsync(exists);

            var logMessage = $"Snag CallOff deleted: Snag Ref [{exists.SnagCallRef}]";
            await LogAudit(originalCallOff, logMessage);
            await CurrentUnitOfWork.SaveChangesAsync();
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

        string SafeTrim(string value) => value?.Trim() ?? string.Empty;

        AddColumnIfChanged(
            SafeTrim(callOff.requested_by),
            SafeTrim(model.requested_by),
            nameof(model.requested_by)
        );
        AddColumnIfChanged(
            callOff.datescheduled,
            model.datescheduled.Date,
            nameof(model.datescheduled)
        );
        AddColumnIfChanged(
            SafeTrim(callOff.service_description),
            SafeTrim(model.service_description),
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
        AddColumnIfChanged(
            SafeTrim(callOff.job_notes),
            SafeTrim(model.job_notes),
            nameof(model.job_notes)
        );
        AddColumnIfChanged(callOff.typeid, model.typeid, nameof(model.typeid));
        AddColumnIfChanged(
            SafeTrim(callOff.plot_description),
            SafeTrim(model.plot_description),
            nameof(model.plot_description)
        );
        AddColumnIfChanged(
            SafeTrim(callOff.sitetext),
            SafeTrim(model.sitetext),
            nameof(model.sitetext)
        );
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
        AddColumnIfChanged(SafeTrim(callOff.notes), SafeTrim(model.notes), nameof(model.notes));
        AddColumnIfChanged(
            SafeTrim(callOff.job_notes),
            SafeTrim(model.job_notes),
            nameof(model.job_notes)
        );
        AddColumnIfChanged(callOff.AM, model.AM, nameof(model.AM));
        AddColumnIfChanged(callOff.start_time, model.start_time, nameof(model.start_time));
        AddColumnIfChanged(
            SafeTrim(callOff.colours),
            SafeTrim(model.colours),
            nameof(model.colours)
        );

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
            description =
                $"Edit {GetEnumDescription((CallOffType)callOff.typeid)}: {callOff.callref}",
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
                    else if (
                        columnName == nameof(model.StartDate)
                        || columnName == nameof(model.staffid)
                    )
                    {
                        string changeDescription =
                            $"Moved CO: {model.callref} from {oldValue} to {newValue}";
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

    #region Update CallOff StartTime And Staff
    public async Task UpdateCallOffStartTimeAndStaff(CalloffDto model)
    {
        var callOff = await callOffRepository.FirstOrDefaultAsync(c => c.Id == model.Id);
        if (callOff is null)
            return;

        var staff = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
        var createdByName = staff?.fullname.Trim() ?? "admin";
        bool isUpdated = false;

        if (
            callOff.start_time != model.start_time
            || callOff.datescheduled.Date != model.StartDate.Date
        )
        {
            callOff.start_time = model.start_time;
            isUpdated = true;

            if (callOff.datescheduled.Date != model.StartDate.Date)
            {
                var auditDescription =
                    $"Moved CO: {callOff.callref} From {callOff.datescheduled.Date:dd/MM/yyyy} To {model.StartDate.Date:dd/MM/yyyy}";
                await InsertAuditEntry(callOff, createdByName, auditDescription, 0);
                callOff.datescheduled = model.StartDate.Date;
            }
        }

        if (callOff.staffid != model.staffid)
        {
            var assignedStaff = await staffRepository.FirstOrDefaultAsync(x =>
                x.Id == model.staffid
            );
            if (assignedStaff is not null)
            {
                string auditDescription =
                    $"Moved CO: {callOff.callref} From {callOff.staff.Trim()} To {assignedStaff.fullname.Trim()}";
                await InsertAuditEntry(callOff, createdByName, auditDescription, 0);
            }

            callOff.staffid = model.staffid;
            callOff.staff = assignedStaff.fullname.Trim();
            isUpdated = true;
        }

        if (isUpdated)
        {
            await callOffRepository.UpdateAsync(callOff);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
    }

    private async Task InsertAuditEntry(
        CallOff callOff,
        string createdByName,
        string description,
        int? customerId
    )
    {
        var auditEntry = new Audit
        {
            siteid = callOff.siteid,
            plotid = 0,
            customerid = customerId ?? 0,
            callref = callOff.callref,
            description = description,
            type = 1,
            fullname = createdByName,
            staffid = (int)AbpSession.UserId,
            date = DateTime.Now,
            fulldescription = null,
        };

        await auditRepository.InsertAsync(auditEntry);
    }
    #endregion

    #region Create New CallOff

    public async Task<CalloffDto> CreateNewCallOff(int originalCallOffId, CalloffDto model)
    {
        var callOff = ObjectMapper.Map<CallOff>(model);
        callOff.TenantId = AbpSession.TenantId ?? 0;

        var createdByName = await GetStaffFullName(AbpSession.UserId) ?? "admin";
        var assignedStaffName = await GetStaffFullName(model.staffid) ?? "unknown";
        var lastCallRef = await GetLastCallRef();

        PopulateCallOffFields(
            callOff,
            model,
            lastCallRef,
            createdByName,
            assignedStaffName,
            new DateTime(1900, 1, 1)
        );

        await callOffRepository.InsertAsync(callOff);
        await CurrentUnitOfWork.SaveChangesAsync();

        await ProcessPlotAssignments(model.plot_description, model.siteid, callOff.Id);
        await ProcessSnags(originalCallOffId, callOff);

        await CurrentUnitOfWork.SaveChangesAsync();

        var (startDateTime, endDateTime) = CalculateTaskDates(callOff);
        return MapToCallOffDto(callOff, startDateTime, endDateTime);
    }

    private async Task<string> GetStaffFullName(long? staffId)
    {
        if (staffId == null)
            return null;
        return await staffRepository
            .GetAll()
            .Where(s => s.Id == staffId)
            .Select(s => s.fullname.Trim())
            .FirstOrDefaultAsync();
    }

    private async Task ProcessPlotAssignments(string plotDescription, int siteId, int callOffId)
    {
        if (string.IsNullOrWhiteSpace(plotDescription))
            return;

        var plotIds = plotDescription
            .Split(',')
            .Select(p => p.Trim())
            .Where(p => int.TryParse(p, out _))
            .Select(int.Parse)
            .ToList();

        if (plotIds.Count == 0)
            return;

        var allPlots = await plotRepository
            .GetAll()
            .Where(p => p.siteid == siteId)
            .Select(p => new { p.Id, p.plot_ref })
            .ToListAsync();

        var validPlotIds = allPlots
            .Where(p =>
                int.TryParse(p.plot_ref?.Trim(), out int plotNumber) && plotIds.Contains(plotNumber)
            )
            .Select(p => p.Id)
            .ToList();

        var existingPlotIds = await CallOffPlotRepository
            .GetAll()
            .Where(cp => cp.CallOffId == callOffId)
            .Select(cp => cp.PlotId)
            .ToListAsync();

        var newPlotIds = validPlotIds
            .Except(existingPlotIds)
            .Select(plotId => new CallOffPlot { CallOffId = callOffId, PlotId = plotId });

        await CallOffPlotRepository.InsertRangeAsync(newPlotIds);
    }

    private async Task ProcessSnags(int originalCallOffId, CallOff callOff)
    {
        if (originalCallOffId == 0)
            return;

        bool exists = await CallOffSnagsRepository
            .GetAll()
            .AnyAsync(s =>
                s.SnagCallOffId == callOff.Id && s.OriginalCallOffId == originalCallOffId
            );

        if (!exists)
        {
            var originalCallOff = await callOffRepository.FirstOrDefaultAsync(c =>
                c.Id == originalCallOffId
            );
            if (originalCallOff != null)
            {
                var newSnag = new CallOffAndSnags
                {
                    OriginalCallOffId = originalCallOff.Id,
                    OriginalCallRef = originalCallOff.callref,
                    SnagCallOffId = callOff.Id,
                    SnagCallRef = callOff.callref,
                    TenantId = (int)AbpSession.TenantId,
                };

                await CallOffSnagsRepository.InsertAsync(newSnag);

                var logMessage =
                    $"Snag CallOff added: Original Ref [{originalCallOff.callref}], Snag Ref [{callOff.callref}]";
                await LogAudit(originalCallOff, logMessage);
            }
        }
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
    #endregion

    #region Created New CallOffe

    [AbpAuthorize(AppPermissions.Pages_Calloff_Create)]
    public async Task<CalloffDto> CreateNewCallOffe(CalloffDto model)
    {
        try
        {
            var isGhost = false;
            var callOff = new CallOff();
            int staffId = model.ftc_staffid > 0 ? model.ftc_staffid : model.staffid;

            var staff = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
            var assignedStaff = await staffRepository.FirstOrDefaultAsync(x => x.Id == staffId);

            var minDateTime = new DateTime(1900, 1, 1);
            var createdByName = staff?.fullname.Trim() ?? "admin";
            var assignedStaffName = assignedStaff?.fullname.Trim() ?? "unknown";

            if (model.ftc_staffid > 0 && model.Id > 0)
            {
                callOff = await UpdateGhost(model);
                isGhost = true;
            }
            else if (model.Id > 0)
            {
                callOff = await UpdateCallOff(model, assignedStaffName, createdByName);
            }
            else
            {
                callOff = ObjectMapper.Map<CallOff>(model);
                var lastCallRef = await GetLastCallRef();

                PopulateCallOffFields(
                    callOff,
                    model,
                    lastCallRef,
                    createdByName,
                    assignedStaffName,
                    minDateTime
                );

                if (AbpSession.TenantId != null)
                    callOff.TenantId = (int)AbpSession.TenantId;

                await callOffRepository.InsertAsync(callOff);
                await CurrentUnitOfWork.SaveChangesAsync();
            }

            var (startDateTime, endDateTime) = CalculateTaskDates(callOff);
            var bankHolidays = await GetBankHolidays(startDateTime, endDateTime);
            var staffHolidays = await GetStaffHolidays(startDateTime, endDateTime);

            var result = await CreateCallOffDto(
                callOff,
                startDateTime,
                endDateTime,
                bankHolidays,
                staffHolidays
            );
            result.IsGhost = isGhost;
            return result;
        }
        catch (Exception ex)
        {
            Logger.Error("Error occurred while creating CallOff", ex);
            throw new UserFriendlyException(
                "An error occurred while processing the request. Please try again later."
            );
        }
    }

    private async Task<CallOff> UpdateGhost(CalloffDto model)
    {
        var callOffs = await callOffRepository
            .GetAll()
            .Where(c => c.callref == model.callref)
            .ToListAsync();

        foreach (var CallOff in callOffs)
        {
            CallOff.ftc_staffid = model.ftc_staffid;
            CallOff.ftc_duration = CallOff.duration;
            CallOff.ftc_start_time = model.start_time;
            CallOff.ftc_status = (int)CallOffStatus.Assigned;
            CallOff.ftc_datescheduled = model.datescheduled.Date;
            await callOffRepository.UpdateAsync(CallOff);
        }

        await CurrentUnitOfWork.SaveChangesAsync();
        return callOffs[0];
    }

    private async Task<CallOff> UpdateCallOff(
        CalloffDto model,
        string assignedStaffName,
        string createdBy
    )
    {
        var callOff = await callOffRepository.FirstOrDefaultAsync(x => x.Id == model.Id);
        if (callOff is not null)
        {
            callOff.staffid = model.staffid;
            callOff.staff = assignedStaffName;
            callOff.start_time = model.start_time;
            callOff.status = (int)CallOffStatus.Assigned;
            callOff.datescheduled = model.datescheduled.Date;
            callOff.ftc_staffid = 0;
            await callOffRepository.UpdateAsync(callOff);

            var vCallOff = await vCallOffRepository.FirstOrDefaultAsync(x =>
                x.CallRef == callOff.callref
            );
            var plotServices = await plot_serviceRepository
                .GetAll()
                .Where(x => x.callref == model.callref)
                .ToListAsync();
            foreach (var plotService in plotServices)
            {
                plotService.status = 6;
                plotService.assignedid = callOff.callref;
                plotService.assigned = assignedStaffName;
                await plot_serviceRepository.UpdateAsync(plotService);
            }
            string auditDescription =
                $"Assigned CALLOFF Ref: {callOff.callref} To {assignedStaffName} On {DateTime.Now.Date}";
            await InsertAuditEntry(callOff, createdBy, auditDescription, vCallOff?.CustomerId);

            var allCallOffsSameCallRef = await callOffRepository
                .GetAll()
                .Where(x => x.callref == model.callref)
                .ToListAsync();
            foreach (var task in allCallOffsSameCallRef)
            {
                task.index_staff_qty++;
                await callOffRepository.UpdateAsync(task);
            }

            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return callOff;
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

    private (DateTime startDateTime, DateTime endDateTime) CalculateTaskDates(CallOff callOff)
    {
        TimeSpan endOfDay = new(18, 0, 0);
        const int totalWorkingMinutes = 10 * 60;
        TimeSpan workingStartTime = new(8, 0, 0);
        var Duration = callOff.ftc_staffid > 0 ? callOff.ftc_duration : callOff.duration;
        var startTime = callOff.ftc_staffid > 0 ? callOff.ftc_start_time : callOff.start_time;
        var startDate = callOff.ftc_staffid > 0 ? callOff.ftc_datescheduled : callOff.datescheduled;
        DateTime startDateTime =
            startDate.Date + workingStartTime + TimeSpan.FromMinutes(startTime * 10);

        DateTime endDateTime = CalculateEndDate(
            startDate.Date + workingStartTime + TimeSpan.FromMinutes(startTime * 10),
            (int)(totalWorkingMinutes * (Duration / 100.0)),
            workingStartTime,
            endOfDay
        );

        return (startDateTime, endDateTime);
    }

    private static DateTime EnsureValidDate(DateTime inputDate, DateTime minDate) =>
        inputDate < minDate ? minDate : inputDate;
    #endregion

    #region Delete or Remove CallOff

    [AbpAuthorize(AppPermissions.Pages_Calloff_Delete)]
    public virtual async Task Delete(int id, int callRef, bool isRemove, bool isSingle)
    {
        if (isRemove)
        {
            await RemoveFromCalendarAsync(id, callRef, isSingle);
        }
        else
        {
            await DeleteCallOffAsync(id, callRef, isSingle);
        }

        await CurrentUnitOfWork.SaveChangesAsync();
    }

    [AbpAuthorize(AppPermissions.Pages_Calloff_Delete)]
    public async Task RemoveGhostFromCalendar(int callRef)
    {
        var callOffs = await callOffRepository
            .GetAll()
            .Where(c => c.callref == callRef)
            .ToListAsync();
        foreach (var callOff in callOffs)
        {
            callOff.ftc_status = 0;
            callOff.ftc_staffid = 0;

            await callOffRepository.UpdateAsync(callOff);
        }
        await CurrentUnitOfWork.SaveChangesAsync();
    }

    private async Task DeleteCallOffAsync(int id, int callRef, bool isSingle)
    {
        var callOffs = await GetCallOffs(id, callRef, isSingle);

        foreach (var callOff in callOffs)
        {
            if (callOff == null)
                continue;

            await UpdateCallOffAsync(callOff, CallOffStatus.UnAssigned, true, isSingle);

            await LogAudit(
                callOff,
                $"Deleted CALLOFF Ref: {callOff.callref} Against {callOff.staff}"
            );

            await UpdatePlotServiceAsync(callOff.callref, CallOffStatus.UnAssigned, true);

            await UpdateCallOffsIndexStaffQtyAsync(callOff.callref);

            await UpdateSiteStatusAsync(callOff.siteid);

            await MarkReminderDeletedAsync(callOff.callref);
        }

        _callOffCache.Clear();
    }

    private async Task RemoveFromCalendarAsync(int id, int callRef, bool isSingle)
    {
        var callOffs = await GetCallOffs(id, callRef, isSingle);

        foreach (var callOff in callOffs)
        {
            StringBuilder messageForLog =
                new($"Remove CALLOFF Ref: {callOff.callref} Against {callOff.staff}");
            if (callOff == null)
                continue;

            await UpdateCallOffAsync(callOff, CallOffStatus.PartAssigned, false, isSingle);
            await LogAudit(callOff, messageForLog.ToString());
            await UpdatePlotServiceAsync(callOff.callref, CallOffStatus.PartAssigned, false);
            await UpdateSiteStatusAsync(callOff.siteid);
        }
    }

    private async Task<List<CallOff>> GetCallOffs(int id, int callRef, bool isSingle)
    {
        return isSingle
            ? await callOffRepository.GetAll().Where(x => x.Id == id).ToListAsync()
            : await callOffRepository.GetAll().Where(x => x.callref == callRef).ToListAsync();
    }

    private async Task UpdateCallOffAsync(
        CallOff callOff,
        CallOffStatus status,
        bool deleted,
        bool isSingle
    )
    {
        callOff.staffid = 0;
        callOff.staff = string.Empty;
        callOff.status = (int)status;
        callOff.deleted = deleted ? 1 : callOff.deleted;
        callOff.index_staff_qty =
            isSingle && callOff.index_staff_qty > 0 ? callOff.index_staff_qty - 1 : 0;
        await callOffRepository.UpdateAsync(callOff);
    }

    private async Task LogAudit(CallOff callOff, string description)
    {
        var user = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
        var customer = await vCallOffRepository.FirstOrDefaultAsync(x =>
            x.CallRef == callOff.callref
        );

        var audit = new Audit
        {
            siteid = callOff.siteid,
            plotid = 0,
            customerid = customer?.CustomerId ?? 0,
            callref = callOff.callref,
            description = description,
            type = (int)CallOffType.Snag,
            fullname = user?.fullname?.Trim() ?? "admin",
            staffid = (int)AbpSession.UserId,
            date = DateTime.Now,
        };

        await auditRepository.InsertAsync(audit);
    }

    private async Task UpdatePlotServiceAsync(int callRef, CallOffStatus status, bool isDeleted)
    {
        var plotServices = await plot_serviceRepository
            .GetAll()
            .Where(x => x.callref == callRef)
            .ToListAsync();

        var user = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
        var customer = await vCallOffRepository.FirstOrDefaultAsync(x => x.CallRef == callRef);

        foreach (var plotService in plotServices)
        {
            if (isDeleted)
                await DeletePlotService(plotService, user, customer);

            plotService.status = (int)status;
            plotService.last_update = null;

            await plot_serviceRepository.UpdateAsync(plotService);
        }

        var unassignedServices = await plot_serviceRepository
            .GetAll()
            .Where(x => x.status == 0 && x.callref > 0)
            .ToListAsync();

        foreach (var service in unassignedServices)
        {
            service.callref = 0;
            service.assigned = string.Empty;

            await plot_serviceRepository.UpdateAsync(service);
        }
    }

    private async Task DeletePlotService(Plot_service serviceDeleted, Staff user, VCalloff VCallOff)
    {
        var plotServiceDeleted = new Plot_service_deleted
        {
            ServiceID = serviceDeleted.serviceID,
            Price = serviceDeleted.price,
            ServiceName = serviceDeleted.service_name.Trim(),
            Priority = serviceDeleted.priority,
            PlotId = serviceDeleted.plotid,
            JobId = serviceDeleted.jobid,
            Status = serviceDeleted.status,
            SiteId = serviceDeleted.siteid,
            AssignedId = serviceDeleted.assignedid,
            Scheduled = serviceDeleted.scheduled,
            Completed = serviceDeleted.completed,
            Sell = serviceDeleted.sell,
            Time = serviceDeleted.time,
            CallOffIdRemove = serviceDeleted.calloffid_remove,
            Assigned = serviceDeleted.assigned.Trim(),
            CallRef = serviceDeleted.callref,
            Inisitals = serviceDeleted.inisitals.Trim(),
            Permetre = serviceDeleted.permetre,
            Qty = serviceDeleted.qty,
            UnitCost = serviceDeleted.unit_cost,
            QtyComplete = serviceDeleted.qty_complete,
            Duplicated = serviceDeleted.duplicated,
            OrigId = serviceDeleted.Id,
        };

        await plotServiceDeletedRepository.InsertAsync(plotServiceDeleted);

        var audit = new Audit
        {
            siteid = serviceDeleted.siteid,
            plotid = serviceDeleted.plotid,
            customerid = VCallOff?.CustomerId ?? 0,
            callref = serviceDeleted.callref,
            description = $"Deleted Service: {serviceDeleted.service_name.Trim()}",
            type = 15,
            fullname = user?.fullname.Trim() ?? "Admin",
            staffid = (int)AbpSession.UserId,
            date = DateTime.Now,
            fulldescription = null,
        };

        await auditRepository.InsertAsync(audit);
    }

    private async Task UpdateCallOffsIndexStaffQtyAsync(int callRef, bool increment = false)
    {
        var callOffs = await callOffRepository
            .GetAll()
            .Where(x => x.callref == callRef && x.deleted == 0)
            .ToListAsync();

        foreach (var callOff in callOffs)
        {
            callOff.index_staff_qty += increment ? 1 : 0;

            await callOffRepository.UpdateAsync(callOff);
        }
    }

    private async Task UpdateSiteStatusAsync(int siteId)
    {
        var site = await siteRepository.FirstOrDefaultAsync(x => x.Id == siteId);

        if (site == null)
            return;

        var completionPercentage = await CalculateCompleteSite(site.Id);
        site.status = 0;
        site.complete = (int)completionPercentage;

        await siteRepository.UpdateAsync(site);
    }

    private async Task<double> CalculateCompleteSite(int siteId)
    {
        double completedPercentage;
        var plots = await plotRepository.GetAll().Where(p => p.siteid == siteId).ToListAsync();
        var plotServices = await plot_serviceRepository
            .GetAll()
            .Where(ps => ps.siteid == siteId && !ps.deleted)
            .ToListAsync();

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

    private async Task MarkReminderDeletedAsync(int callRef)
    {
        var reminder = await reminderRepository.FirstOrDefaultAsync(x => x.reference == callRef);

        if (reminder == null)
            return;

        reminder.deleted = true;

        await reminderRepository.UpdateAsync(reminder);
    }

    #endregion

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
            await AddAuditEntry(parameters, callOffs[0], customer, createdByName);

            if (IsStatusCompleted(parameters))
                await UpdateSiteStatus(callOffs[0].siteid, SiteStatus.Active);

            var plotServices = await GetPlotServicesByCallRef(parameters.CallRef);
            if (parameters.SelectedServices != null && parameters.SelectedServices.Count != 0)
            {
                await UpdateSelectedServices(plotServices, parameters.SelectedServices);
                await UpdateNotSelectedServicesAndCreateNewCallOff(
                    plotServices,
                    parameters,
                    createdByName,
                    callOffs[0]
                );
            }
            else
                await UpdatePlotServicesStatus(plotServices, parameters.NewStatus);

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

    private async Task<List<CallOff>> GetCallOffsByCallRef(int callRef) =>
        await callOffRepository.GetAll().Where(x => x.callref == callRef).ToListAsync();

    private async Task<List<Plot_service>> GetPlotServicesByCallRef(int callRef) =>
        await plot_serviceRepository.GetAll().Where(x => x.callref == callRef).ToListAsync();

    private async Task UpdateCallOffsStatus(List<CallOff> callOffs, CompleteParams completeParams)
    {
        foreach (var callOff in callOffs)
        {
            callOff.status = completeParams.NewStatus;
            if (IsStatusCompleted(completeParams))
                callOff.datecomplete = completeParams.DateComplete.Value;

            await callOffRepository.UpdateAsync(callOff);
        }
    }

    private static bool IsStatusCompleted(CompleteParams completeParams) =>
        completeParams.NewStatus == (int)CallOffStatus.Completed
        && completeParams.DateComplete != null;

    private async Task UpdateSiteStatus(int siteId, SiteStatus status)
    {
        var site = await siteRepository.FirstOrDefaultAsync(x => x.Id == siteId);
        if (site != null)
        {
            site.status = (int)status;
            await siteRepository.UpdateAsync(site);
        }
    }

    private async Task UpdateSelectedServices(
        List<Plot_service> plotServices,
        List<SelectedServiceDto> selectedServices
    )
    {
        selectedServices = selectedServices.Where(x => x.Status != 11).ToList();
        foreach (var selectionService in selectedServices)
        {
            var plotService = plotServices.FirstOrDefault(x => x.Id == selectionService.Id);
            if (plotService != null)
            {
                plotService.qty = selectionService.DoneQty;
                plotService.status =
                    selectionService.Qty == selectionService.DoneQty ? selectionService.Status : 11;
                plotService.price = plotService.unit_cost * selectionService.DoneQty;
                await plot_serviceRepository.UpdateAsync(plotService);
            }
        }
    }

    private async Task UpdateNotSelectedServicesAndCreateNewCallOff(
        List<Plot_service> plotServices,
        CompleteParams completeParams,
        string createdByName,
        CallOff originalCallOff
    )
    {
        // Step 1: Filter and clone not selected services
        var notSelectedServices = plotServices
            .Where(service =>
                !completeParams
                    .SelectedServices.Select(selected => selected.Id)
                    .Contains(service.Id)
            )
            .ToList();

        var notSelectedServicesClone = ClonePlotServices(notSelectedServices);

        // Step 2: Update original services
        await UpdateOriginalServicesAsync(notSelectedServices);

        // Step 3: Create a new call-off if there are services to add
        if (notSelectedServicesClone.Count != 0)
        {
            await CreateAndInsertNewCallOffAsync(
                notSelectedServicesClone,
                completeParams,
                createdByName,
                originalCallOff
            );
        }
    }

    private static List<Plot_service> ClonePlotServices(List<Plot_service> services) =>
        services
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

    private async Task UpdateOriginalServicesAsync(List<Plot_service> services)
    {
        foreach (var service in services)
        {
            service.qty = 0;
            service.price = 0;
            service.status = 11;
            await plot_serviceRepository.UpdateAsync(service);
        }
    }

    private async Task CreateAndInsertNewCallOffAsync(
        List<Plot_service> notSelectedServicesClone,
        CompleteParams completeParams,
        string createdByName,
        CallOff originalCallOff
    )
    {
        var newCallOff = CreateNewCallOff(
            notSelectedServicesClone,
            createdByName,
            originalCallOff,
            await GetLastCallRef()
        );
        await callOffRepository.InsertAsync(newCallOff);

        var fullDescription = new StringBuilder("Services Moved:\n");
        foreach (var service in notSelectedServicesClone)
        {
            var selectedService = completeParams.SelectedServices.FirstOrDefault(x =>
                x.Id == service.Id
            );
            service.qty -= selectedService?.DoneQty ?? 0;
            service.price = service.unit_cost * service.qty;
            service.callref = newCallOff.callref;
            service.Id = 0;
            await plot_serviceRepository.InsertAsync(service);

            fullDescription.AppendLine(
                $"Plot: {service.plotid}, "
                    + $"Service: {service.service_name.Trim()}, "
                    + $"Qty: {service.qty}, "
                    + $"Unit Cost: {service.unit_cost}"
            );
        }

        var auditEntry = new Audit
        {
            plotid = 0,
            customerid = 0,
            date = DateTime.Now,
            fullname = createdByName,
            type = newCallOff.typeid,
            siteid = newCallOff.siteid,
            callref = newCallOff.callref,
            staffid = (int)AbpSession.UserId,
            description = $"Created from CallOff {newCallOff.callref} On {DateTime.Now:dd/MM/yyyy}",
            fulldescription = fullDescription.ToString(),
        };
        await auditRepository.InsertAsync(auditEntry);

        auditEntry.callref = originalCallOff.callref;
        auditEntry.description =
            $"Services moved to CALLOFF Ref: {newCallOff.callref} On {DateTime.Now:dd/MM/yyyy}";
        await auditRepository.InsertAsync(auditEntry);

        await CurrentUnitOfWork.SaveChangesAsync();

        // Fetch plots associated with the new calloff
        var plotServices = await plot_serviceRepository
            .GetAll()
            .Where(x => x.callref == newCallOff.callref)
            .Select(x => x.plotid)
            .ToListAsync();

        // Create the main CallOffAndSnags record (without PlotId)
        var registerSnagOnCallOff = new CallOffAndSnags
        {
            OriginalCallOffId = originalCallOff.Id,
            SnagCallOffId = newCallOff.Id,

            OriginalCallRef = originalCallOff.callref,
            SnagCallRef = newCallOff.callref,

            TenantId = AbpSession?.TenantId ?? 0,
        };
        // Insert into CallOffAndSnags and get the generated ID
        await CallOffSnagsRepository.InsertAsync(registerSnagOnCallOff);
        await CurrentUnitOfWork.SaveChangesAsync();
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
    )
    {
        return new()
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
    }

    private async Task UpdatePlotServicesStatus(List<Plot_service> plotServices, int status)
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
        string createdByName
    )
    {
        var auditEntry = new Audit
        {
            plotid = 0,
            date = DateTime.Now,
            type = callOff.typeid,
            siteid = callOff.siteid,
            fullname = createdByName,
            callref = completeParams.CallRef,
            staffid = (int)AbpSession.UserId,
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
                $"Complete CALLOFF Ref: {completeParams.CallRef} on {completeParams.DateComplete:dd/MM/yyyy}",
            CallOffStatus.UnAssigned => $"UnAssigned CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.PartComplete => $"PartComplete CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.PartAssigned => $"PartAssigned CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.UnAssignedPart => $"UnAssignedPart CALLOFF Ref: {completeParams.CallRef}",
            CallOffStatus.Confirmed => $"Confirmed CALLOFF Ref: {completeParams.CallRef}",
            _ => $"{completeParams.NewStatus} CALLOFF Ref: {completeParams.CallRef}",
        };
    }
    #endregion

    #region Update CallOff
    public async Task<CalloffDto> UpdateCallOffDragAndDrop(CalloffDto model)
    {
        var callOff = await callOffRepository.FirstOrDefaultAsync(c => c.Id == model.Id);
        var staff = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
        var assignedStaff = await staffRepository.FirstOrDefaultAsync(x => x.Id == model.staffid);

        var minDateTime = new DateTime(1900, 1, 1);
        var createdByName = staff?.fullname.Trim() ?? "admin";
        var assignedStaffName = assignedStaff?.fullname.Trim() ?? "unknown";
        if (callOff is not null)
        {
            callOff.start_time = model.start_time;
            callOff.staff = assignedStaffName;
            callOff.staffid = staff.Id;
            callOff.datescheduled = model.datescheduled;

            await callOffRepository.UpdateAsync(callOff);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        var (startDateTime, endDateTime) = CalculateTaskDates(callOff);
        var bankHolidays = await GetBankHolidays(startDateTime, endDateTime);
        var staffHolidays = await GetStaffHolidays(startDateTime, endDateTime);

        return await CreateCallOffDto(
            callOff,
            startDateTime,
            endDateTime,
            bankHolidays,
            staffHolidays
        );
    }

    public async Task UpdateCallOff(UpdateCallOffParameters model)
    {
        await HandleReminder(model.Input.callref, model.ReminderDate, model.Input.sitetext);
        await UpdatePlotServices(model);
        await UpdateCallOffDetails(model.Input, model.RemovedServices);
        await UpdateSnagsCallOff(model.Input, model.Snags);

        await CurrentUnitOfWork.SaveChangesAsync();
    }

    private async Task HandleReminder(int callRef, DateTime? reminderDate, string siteText)
    {
        if (reminderDate == null)
        {
            var remindersForDelete = await reminderRepository
                .GetAll()
                .Where(x => x.reference == callRef && x.type == "Cancel")
                .ToListAsync();

            foreach (var reminder in remindersForDelete)
                await reminderRepository.DeleteAsync(reminder);
        }
        else
        {
            var reminder = new Reminders
            {
                type = "Cancel",
                repeat = false,
                reference = callRef,
                date = reminderDate.Value,
                description = siteText.Trim(),
            };
            await reminderRepository.InsertAsync(reminder);
        }
    }

    private async Task UpdatePlotServices(UpdateCallOffParameters model)
    {
        var customer = await vCallOffRepository.FirstOrDefaultAsync(x =>
            x.CallRef == model.Input.callref
        );
        var staff = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
        var createdByName = staff?.fullname.Trim() ?? "admin";

        await RemovePlotServicesAsync(
            model.RemovedServices,
            model.Input.callref,
            customer?.CustomerId ?? 0,
            createdByName
        );
        await UpdatePlotServicesAsync(
            model.UpdatedServices,
            model.Input.callref,
            customer?.CustomerId ?? 0,
            createdByName
        );
    }

    private async Task RemovePlotServicesAsync(
        List<int> removedServiceIds,
        int callRef,
        int customerId,
        string createdByName
    )
    {
        foreach (var removedId in removedServiceIds)
        {
            var plotService = await plot_serviceRepository.FirstOrDefaultAsync(ps =>
                ps.Id == removedId
            );
            if (plotService != null)
            {
                // Update plotService to reflect removal
                plotService.callref = 0;
                plotService.status = 0;
                plotService.assigned = " ";
                await plot_serviceRepository.UpdateAsync(plotService);

                // Add audit record for removal
                var auditRecord = new Audit
                {
                    siteid = plotService.siteid,
                    plotid = plotService.Id,
                    customerid = customerId,
                    callref = callRef,
                    description = $"Removed {plotService.service_name} from CallOff {callRef}",
                    type = 15,
                    fullname = createdByName,
                    staffid = (int)AbpSession.UserId,
                    date = DateTime.Now,
                };

                await auditRepository.InsertAsync(auditRecord);
            }
        }
    }

    private async Task UpdatePlotServicesAsync(
        List<VCalloffService> updatedServices,
        int callRef,
        int customerId,
        string createdByName
    )
    {
        foreach (var updatedService in updatedServices)
        {
            var plotService = await plot_serviceRepository.FirstOrDefaultAsync(ps =>
                ps.Id == updatedService.Id
            );

            if (plotService != null)
            {
                var changes = TrackChanges(plotService, updatedService);

                plotService.qty = updatedService.Qty;
                plotService.unit_cost = updatedService.UnitCost;
                await plot_serviceRepository.UpdateAsync(plotService);

                if (changes.Count != 0)
                {
                    var auditRecord = new Audit
                    {
                        siteid = plotService.siteid,
                        plotid = plotService.Id,
                        customerid = customerId,
                        callref = callRef,
                        description =
                            $"Updated {plotService.service_name}: {string.Join(", ", changes)}",
                        type = 16,
                        fullname = createdByName,
                        staffid = (int)AbpSession.UserId,
                        date = DateTime.Now,
                    };

                    await auditRepository.InsertAsync(auditRecord);
                }
            }
        }
    }

    private List<string> TrackChanges(Plot_service plotService, VCalloffService updatedService)
    {
        var updatedColumns = GetUpdatedColumns(plotService, updatedService);
        var changes = new List<string>();

        foreach (var columnName in updatedColumns)
        {
            var plotProperty = typeof(Plot_service).GetProperty(columnName);
            var updatedProperty = typeof(VCalloffService).GetProperty(columnName);

            if (plotProperty != null && updatedProperty != null)
            {
                var oldValue = plotProperty.GetValue(plotService);
                var newValue = updatedProperty.GetValue(updatedService);

                if (!Equals(oldValue, newValue))
                {
                    changes.Add($"{columnName} changed from '{oldValue}' to '{newValue}'");
                }
            }
        }

        return changes;
    }

    private static List<string> GetUpdatedColumns(
        Plot_service plotService,
        VCalloffService updatedService
    )
    {
        var updatedColumns = new List<string>();

        void AddColumnIfChanged<T>(T original, T updated, string columnName)
        {
            if (!EqualityComparer<T>.Default.Equals(original, updated))
            {
                updatedColumns.Add(columnName);
            }
        }

        AddColumnIfChanged(plotService.qty, updatedService.Qty, nameof(plotService.qty));
        AddColumnIfChanged(
            plotService.unit_cost,
            updatedService.UnitCost,
            nameof(plotService.unit_cost)
        );

        return updatedColumns;
    }

    private async Task UpdateCallOffDetails(CalloffDto input, List<int> removedServices)
    {
        var callOffs = await callOffRepository
            .GetAll()
            .Where(c => c.callref == input.callref && c.callref != 0)
            .ToListAsync();

        if (callOffs.Count == 0)
            return;

        var changes = new List<string>();
        var updatedColumns = GetUpdatedColumns(callOffs.FirstOrDefault(), input);
        TrackChanges(callOffs.FirstOrDefault(), input, changes, updatedColumns);

        var plotServices = await plot_serviceRepository
            .GetAll()
            .Where(x => removedServices.Contains(x.Id))
            .ToListAsync();
        foreach (var plotService in plotServices)
        {
            var changeDescription =
                $"Delete Plot: {plotService.plotid}, Service: {plotService.service_name}, "
                + $"Qty: {plotService.qty}, Unit Cost: {plotService.unit_cost:F2}";
            changes.Add(changeDescription);
        }

        foreach (var callOff in callOffs)
        {
            callOff.requested_by = input.requested_by.Trim();
            callOff.notes = input.notes.Trim();
            callOff.job_notes = input.job_notes.Trim();
            callOff.notesprice = input.notesprice;
            callOff.totalprice = input.totalprice;
            callOff.duration = input.duration;
            callOff.next_available = input.next_available;
            callOff.index_staff_qty = input.index_staff_qty;
            callOff.colours = input.colours;
            callOff.AM = input.AM;

            await callOffRepository.UpdateAsync(callOff);
        }

        if (changes.Count > 0)
        {
            await CreateAuditEntry(callOffs.FirstOrDefault(), input, changes);
        }
    }

    private async Task UpdateSnagsCallOff(CalloffDto originalCallOff, List<CalloffDto> snags)
    {
        foreach (var snag in snags)
        {
            bool exists = await CallOffSnagsRepository
                .GetAll()
                .AnyAsync(s =>
                    s.OriginalCallOffId == originalCallOff.Id && s.SnagCallOffId == snag.Id
                );

            if (!exists)
            {
                var newSnag = new CallOffAndSnags
                {
                    OriginalCallOffId = originalCallOff.Id,
                    OriginalCallRef = originalCallOff.callref,
                    SnagCallOffId = snag.Id,
                    SnagCallRef = snag.callref,
                    TenantId = (int)AbpSession.TenantId,
                };

                await CallOffSnagsRepository.InsertAsync(newSnag);
                var logMessage =
                    $"Snag CallOff added: Original Ref [{originalCallOff.callref}], Snag Ref [{snag.callref}]";

                await LogAudit(ObjectMapper.Map<CallOff>(originalCallOff), logMessage);
            }
        }

        await CurrentUnitOfWork.SaveChangesAsync();
    }

    #endregion

    #region Reinstate Call Off
    public async Task ReinstateCallOff(int callRef, int siteId, List<int> servicesDeletedIds)
    {
        var callOffs = await callOffRepository
            .GetAll()
            .Where(c => c.callref == callRef && c.siteid == siteId && c.deleted == 1)
            .ToListAsync();

        if (callOffs.Count == 0)
            throw new UserFriendlyException($"No CallOffs found for CallRef {callRef}.");

        var customer = await vCallOffRepository.FirstOrDefaultAsync(x => x.CallRef == callRef);
        var staff = await staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
        var createdByName = staff?.fullname.Trim() ?? "admin";

        await UpdateCallOffs(callOffs, siteId);
        await ProcessDeletedServices(callRef, servicesDeletedIds);
        await CreateAuditEntry(callRef, siteId, customer?.CustomerId ?? 0, createdByName);

        await CurrentUnitOfWork.SaveChangesAsync();
        _callOffCache.Clear();
    }

    private async Task UpdateCallOffs(IEnumerable<CallOff> callOffs, int siteId)
    {
        foreach (var callOff in callOffs)
        {
            callOff.deleted = 0;
            callOff.status = (int)CallOffStatus.PartAssigned;
            callOff.siteid = siteId;
            await callOffRepository.UpdateAsync(callOff);
        }
    }

    private async Task ProcessDeletedServices(int callRef, List<int> servicesDeletedIds)
    {
        foreach (var id in servicesDeletedIds)
        {
            var plotService = await plot_serviceRepository.FirstOrDefaultAsync(x => x.Id == id);
            if (plotService != null)
            {
                plotService.status = 4;
                plotService.callref = callRef;
                await plot_serviceRepository.UpdateAsync(plotService);
            }

            var deletedService = await plotServiceDeletedRepository.FirstOrDefaultAsync(x =>
                x.Id == id
            );
            if (deletedService != null)
            {
                await plotServiceDeletedRepository.DeleteAsync(deletedService);
            }
        }
    }

    private async Task CreateAuditEntry(
        int callRef,
        int siteId,
        int customerId,
        string createdByName
    )
    {
        var auditEntry = new Audit
        {
            siteid = siteId,
            plotid = 0,
            customerid = customerId,
            callref = callRef,
            description = $"Reinstated CALLOFF Ref: {callRef}",
            type = 1,
            fullname = createdByName,
            staffid = (int)AbpSession.UserId,
            date = DateTime.Now,
            fulldescription = null,
        };

        await auditRepository.InsertAsync(auditEntry);
    }
    #endregion

    #endregion
}
