using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using KDScheduler.Audits;
using KDScheduler.Authorization;
using KDScheduler.CallOffs;
using KDScheduler.Site_note.Dtos;
using KDScheduler.Staffs;
using KDScheduler.VCallOff;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Site_note;

[AbpAuthorize(AppPermissions.Pages_Site_notes)]
public class Site_notesAppService : KDSchedulerAppServiceBase, ISite_notesAppService
{
    private readonly IRepository<Audit> _auditRepository;
    private readonly IRepository<Staff> _staffRepository;
    private readonly IRepository<CallOff> _callOffRepository;
    private readonly IRepository<Site_notes> _site_notesRepository;

    public Site_notesAppService(
        IRepository<Site_notes> site_notesRepository,
        IRepository<CallOff> callOffRepository,
        IRepository<Audit> auditRepository,
        IRepository<Staff> staffRepository
    )
    {
        _callOffRepository = callOffRepository;
        _site_notesRepository = site_notesRepository;
        _auditRepository = auditRepository;
        _staffRepository = staffRepository;
    }

    public virtual async Task<PagedResultDto<GetSite_notesForViewDto>> GetAll(
        GetAllSite_notesInput input
    )
    {
        var filteredSite_notes = _site_notesRepository
            .GetAll()
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e => false || e.notes.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
            .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.notesFilter),
                e => e.notes.Contains(input.notesFilter)
            )
            .WhereIf(input.MinstaffidFilter != null, e => e.staffid >= input.MinstaffidFilter)
            .WhereIf(input.MaxstaffidFilter != null, e => e.staffid <= input.MaxstaffidFilter)
            .WhereIf(input.MindateFilter != null, e => e.date >= input.MindateFilter)
            .WhereIf(input.MaxdateFilter != null, e => e.date <= input.MaxdateFilter)
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            )
            .WhereIf(input.MincallrefFilter != null, e => e.callref >= input.MincallrefFilter)
            .WhereIf(input.MaxcallrefFilter != null, e => e.callref <= input.MaxcallrefFilter)
            .WhereIf(
                input.importantFilter.HasValue && input.importantFilter > -1,
                e =>
                    (input.importantFilter == 1 && e.important)
                    || (input.importantFilter == 0 && !e.important)
            );

        var pagedAndFilteredSite_notes = filteredSite_notes
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var site_notes =
            from o in pagedAndFilteredSite_notes
            select new
            {
                o.Id,
                o.siteid,
                o.notes,
                o.staffid,
                o.date,
                o.deleted,
                o.callref,
                o.important,
            };

        var totalCount = await filteredSite_notes.CountAsync();

        var dbList = await site_notes.ToListAsync();
        var results = new List<GetSite_notesForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetSite_notesForViewDto()
            {
                Site_notes = new Site_notesDto
                {
                    id = o.Id,
                    siteid = o.siteid,
                    notes = o.notes,
                    staffid = o.staffid,
                    date = o.date,
                    deleted = o.deleted,
                    callref = o.callref,
                    important = o.important,
                    Id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetSite_notesForViewDto>(totalCount, results);
    }

    public virtual async Task<GetSite_notesForViewDto> GetSite_notesForView(int id)
    {
        var site_notes = await _site_notesRepository.GetAsync(id);

        var output = new GetSite_notesForViewDto
        {
            Site_notes = ObjectMapper.Map<Site_notesDto>(site_notes),
        };

        return output;
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Edit)]
    public virtual async Task<GetSite_notesForEditOutput> GetSite_notesForEdit(EntityDto input)
    {
        var site_notes = await _site_notesRepository.FirstOrDefaultAsync(input.Id);

        var output = new GetSite_notesForEditOutput
        {
            Site_notes = ObjectMapper.Map<CreateOrEditSite_notesDto>(site_notes),
        };

        return output;
    }

    public virtual async Task CreateOrEdit(CreateOrEditSite_notesDto input)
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

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Create)]
    protected virtual async Task Create(CreateOrEditSite_notesDto input)
    {
        var site_notes = ObjectMapper.Map<Site_notes>(input);

        if (AbpSession.TenantId != null)
        {
            site_notes.TenantId = (int)AbpSession.TenantId;
        }

        await _site_notesRepository.InsertAsync(site_notes);
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Edit)]
    protected virtual async Task Update(CreateOrEditSite_notesDto input)
    {
        var site_notes = await _site_notesRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, site_notes);
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        await _site_notesRepository.DeleteAsync(input.Id);
    }

    public class NewNoteDto
    {
        public int NoteId { get; set; }
        public int CallRef { get; set; }
        public string Note { get; set; }
        public bool Important { get; set; }
        public DateTime? ExpireDate { get; set; }
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Create)]
    public async Task AddNewNoteAsync([FromBody] NewNoteDto dto)
    {
        var callOffs = await _callOffRepository
            .GetAll()
            .Where(x => x.callref == dto.CallRef)
            .ToListAsync();

        if (callOffs.Count == 0)
            return;

        await AddSiteNoteAsync(callOffs.First().siteid, dto);
        await UpdateCallOffNoteCountsAsync(callOffs);

        await CurrentUnitOfWork.SaveChangesAsync();
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Create)]
    public async Task AddNewSiteNoteAsync(int siteId, string note, bool important)
    {
        var callOffs = await _site_notesRepository
            .GetAll()
            .Where(x => x.siteid == siteId)
            .ToListAsync();

        if (callOffs.Count == 0)
            return;

        await AddSiteNoteAsync(siteId, note, important);
        //await UpdateCallOffNoteCountsAsync(callOffs);

        await CurrentUnitOfWork.SaveChangesAsync();
    }

    private async Task AddSiteNoteAsync(int siteId, NewNoteDto dto)
    {
        var siteNote = new Site_notes
        {
            siteid = siteId,
            notes = dto.Note,
            date = DateTime.Now,
            callref = dto.CallRef,
            important = dto.Important,
            ExpireDate = dto.ExpireDate,
            staffid = (int)AbpSession.UserId,
        };

        await _site_notesRepository.InsertAsync(siteNote);
    }

    private async Task AddSiteNoteAsync(int siteId, string note, bool important)
    {
        var siteNote = new Site_notes
        {
            callref = 0,
            notes = note,
            siteid = siteId,
            date = DateTime.Now,
            important = important,
            staffid = (int)AbpSession.UserId,
        };

        await _site_notesRepository.InsertAsync(siteNote);
    }

    private async Task UpdateCallOffNoteCountsAsync(List<CallOff> callOffs)
    {
        foreach (var callOff in callOffs)
        {
            callOff.note_count++;
            await _callOffRepository.UpdateAsync(callOff);
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Edit)]
    public async Task UpdateSiteNote([FromBody] NewNoteDto dto)
    {
        var currentNote = await _site_notesRepository
            .GetAll()
            .FirstOrDefaultAsync(x => x.Id == dto.NoteId);

        if (currentNote is not null)
        {
            currentNote.notes = dto.Note;
            currentNote.important = dto.Important;
            currentNote.ExpireDate = dto.ExpireDate;
            await _site_notesRepository.UpdateAsync(currentNote);

            await CurrentUnitOfWork.SaveChangesAsync();
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Delete)]
    public async Task DeleteSiteNote(int noteId, int callRef)
    {
        var currentNote = await _site_notesRepository.FirstOrDefaultAsync(x => x.Id == noteId);
        if (currentNote is not null)
        {
            currentNote.deleted = true;
            await _site_notesRepository.UpdateAsync(currentNote);

            var callOffs = await _callOffRepository
                .GetAll()
                .Where(c => c.callref == callRef)
                .ToListAsync();
            var staff = await _staffRepository.FirstOrDefaultAsync(x => x.Id == AbpSession.UserId);
            var createdByName = staff?.fullname.Trim() ?? "admin";

            foreach (CallOff callOff in callOffs)
            {
                callOff.note_count--;
                await _callOffRepository.UpdateAsync(callOff);
                string auditDescription = $"Delete Note:- {TruncateString(currentNote.notes, 130)}";
                await InsertAuditEntry(callOff, createdByName, auditDescription, 0);
            }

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

        await _auditRepository.InsertAsync(auditEntry);
    }

    private string TruncateString(string value, int maxLength)
    {
        if (string.IsNullOrEmpty(value))
            return value;
        return value.Length > maxLength ? value.Substring(0, maxLength) + "..." : value;
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Delete)]
    public async Task DeleteNote(int noteId, string siteid)
    {
        int intsiteid = Convert.ToInt32(siteid);
        var currentNote = await _site_notesRepository.FirstOrDefaultAsync(x => x.Id == noteId);
        if (currentNote is not null)
        {
            currentNote.deleted = true;
            await _site_notesRepository.UpdateAsync(currentNote);

            var currentSiteNote = await _site_notesRepository.FirstOrDefaultAsync(_ =>
                _.siteid == intsiteid
            );
            if (currentSiteNote is not null)
            {
                //currentCallOff.note_count--;
                await _site_notesRepository.UpdateAsync(currentSiteNote);
            }
            await CurrentUnitOfWork?.SaveChangesAsync();
        }
    }
}
