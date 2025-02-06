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
using KDScheduler.CallOffs;
using KDScheduler.Site_note.Dtos;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Site_note;

[AbpAuthorize(AppPermissions.Pages_Site_notes)]
public class Site_notesAppService : KDSchedulerAppServiceBase, ISite_notesAppService
{
    private readonly IRepository<CallOff> _callOffRepository;
    private readonly IRepository<Site_notes> _site_notesRepository;

    public Site_notesAppService(
        IRepository<Site_notes> site_notesRepository,
        IRepository<CallOff> callOffRepository
    )
    {
        _callOffRepository = callOffRepository;
        _site_notesRepository = site_notesRepository;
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

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Create)]
    public async Task AddNewNoteAsync(int callRef, string note, bool important)
    {
        var callOffs = await _callOffRepository
            .GetAll()
            .Where(x => x.callref == callRef)
            .ToListAsync();

        if (callOffs.Count == 0)
            return;

        await AddSiteNoteAsync(callOffs.First().siteid, callRef, note, important);
        await UpdateCallOffNoteCountsAsync(callOffs);
        try
        {
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw;
        }
    }
    [AbpAuthorize(AppPermissions.Pages_Site_notes_Create)]
    public async Task AddNewSiteNoteAsync(string siteid, string note, bool important)
    {
       int insiteid = Convert.ToInt32(siteid);
        var callOffs = await _site_notesRepository
            .GetAll()
            .Where(x => x.siteid == insiteid)
            .ToListAsync();

        if (callOffs.Count == 0)
            return;

        await AddSiteNoteAsync(siteid,  note, important);
        //await UpdateCallOffNoteCountsAsync(callOffs);
        try
        {
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw;
        }
    }
    private async Task AddSiteNoteAsync(int siteId, int callRef, string note, bool important)
    {
        var siteNote = new Site_notes
        {
            siteid = siteId,
            staffid = (int)AbpSession.UserId,
            notes = note,
            date = DateTime.Now,
            callref = callRef,
            important = important,
        };

        await _site_notesRepository.InsertAsync(siteNote);
    }
    private async Task AddSiteNoteAsync(string siteId, string note, bool important)
    {
        int intsiteId = Convert.ToInt32(siteId);
        var siteNote = new Site_notes
        {
            siteid = intsiteId,
            staffid = (int)AbpSession.UserId,
            notes = note,
            callref=0,
            date = DateTime.Now,
            important = important,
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
    public async Task UpdateSiteNote(int noteId, string note, bool important)
    {
        var currentNote = await _site_notesRepository
            .GetAll()
            .FirstOrDefaultAsync(x => x.Id == noteId);

        if (currentNote is not null)
        {
            currentNote.notes = note;
            currentNote.important = important;
            await _site_notesRepository.UpdateAsync(currentNote);

            await CurrentUnitOfWork.SaveChangesAsync();
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Site_notes_Delete)]
    public async Task DeleteSiteNote(int noteId, int callRef)
    {
        var currentNote = await _site_notesRepository
            .GetAll()
            .FirstOrDefaultAsync(x => x.Id == noteId);
        if (currentNote is not null)
        {
            currentNote.deleted = true;
            await _site_notesRepository.UpdateAsync(currentNote);

            var currentCallOff = await _callOffRepository
                .GetAll()
                .FirstOrDefaultAsync(_ => _.callref == callRef);
            if (currentCallOff is not null)
            {
                currentCallOff.note_count--;
                await _callOffRepository.UpdateAsync(currentCallOff);
            }
            await CurrentUnitOfWork?.SaveChangesAsync();
        }
    }
    [AbpAuthorize(AppPermissions.Pages_Site_notes_Delete)]
    public async Task DeleteNote(int noteId, string siteid)
    {
        int intsiteid = Convert.ToInt32(siteid);
        var currentNote = await _site_notesRepository
            .GetAll()
            .FirstOrDefaultAsync(x => x.Id == noteId);
        if (currentNote is not null)
        {
            currentNote.deleted = true;
            await _site_notesRepository.UpdateAsync(currentNote);

            var currentSiteNote = await _site_notesRepository
                .GetAll()
                .FirstOrDefaultAsync(_ => _.siteid == intsiteid);
            if (currentSiteNote is not null)
            {
                //currentCallOff.note_count--;
                await _site_notesRepository.UpdateAsync(currentSiteNote);
            }
            await CurrentUnitOfWork?.SaveChangesAsync();
        }
    }
}
