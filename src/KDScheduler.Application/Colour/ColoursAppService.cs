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
using KDScheduler.Colour.Dtos;
using KDScheduler.Colour.Exporting;
using KDScheduler.Dto;
using KDScheduler.Exporting;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Colour;

[AbpAuthorize(AppPermissions.Pages_Colours)]
public class ColoursAppService : KDSchedulerAppServiceBase, IColoursAppService
{
    private readonly IRepository<Colours> _coloursRepository;
    private readonly IColoursExcelExporter _coloursExcelExporter;

    public ColoursAppService(
        IRepository<Colours> coloursRepository,
        IColoursExcelExporter coloursExcelExporter
    )
    {
        _coloursRepository = coloursRepository;
        _coloursExcelExporter = coloursExcelExporter;
    }

    public virtual async Task<PagedResultDto<GetColoursForViewDto>> GetAll(GetAllColoursInput input)
    {
        var filteredColours = _coloursRepository
            .GetAll()
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e => false || e.colour.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.colourFilter),
                e => e.colour.Contains(input.colourFilter)
            )
            .WhereIf(input.MinrgbFilter != null, e => e.rgb >= input.MinrgbFilter)
            .WhereIf(input.MaxrgbFilter != null, e => e.rgb <= input.MaxrgbFilter)
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            )
            .WhereIf(
                input.specialFilter.HasValue && input.specialFilter > -1,
                e =>
                    (input.specialFilter == 1 && e.special)
                    || (input.specialFilter == 0 && !e.special)
            );

        var pagedAndFilteredColours = filteredColours
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var colours =
            from o in pagedAndFilteredColours
            select new
            {
                o.Id,
                o.colour,
                o.rgb,
                o.deleted,
                o.special,
                o.last_update,
            };

        var totalCount = await filteredColours.CountAsync();

        var dbList = await colours.ToListAsync();
        var results = new List<GetColoursForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetColoursForViewDto()
            {
                Colours = new ColoursDto
                {
                    // id = o.Id,
                    colour = o.colour,
                    rgb = o.rgb,
                    deleted = o.deleted,
                    special = o.special,
                    last_update = BitConverter.ToString(o.last_update),
                    Id = o.Id,
                },
            };

            results.Add(res);
        }
        return new PagedResultDto<GetColoursForViewDto>(totalCount, results);
    }
    public virtual async Task<PagedResultDto<GetColoursForViewDto>> GetAllColoursService()
    {
        var filteredColours = _coloursRepository
            .GetAll().Where(x => !x.deleted);


        var pagedAndFilteredColours = filteredColours
            .OrderBy(x => x.colour);
            //.PageBy(input);

        var colours =
            from o in pagedAndFilteredColours
            select new
            {
                o.Id,
                o.colour,
                o.rgb,
                o.deleted,
                o.special,
                o.last_update,
            };

        var totalCount = await filteredColours.CountAsync();

        var dbList = await colours.ToListAsync();
        var results = new List<GetColoursForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetColoursForViewDto()
            {
                Colours = new ColoursDto
                {
                    // id = o.Id,
                    colour = o.colour,
                    rgb = o.rgb,
                    deleted = o.deleted,
                    special = o.special,
                    last_update = BitConverter.ToString(o.last_update),
                    Id = o.Id,
                },
            };

            results.Add(res);
        }
        return new PagedResultDto<GetColoursForViewDto>(totalCount, results);
    }
    public virtual async Task<GetColoursForViewDto> GetColoursForView(int id)
    {
        var colours = await _coloursRepository.GetAsync(id);

        var output = new GetColoursForViewDto { Colours = ObjectMapper.Map<ColoursDto>(colours) };

        return output;
    }

    [AbpAuthorize(AppPermissions.Pages_Colours_Edit)]
    public virtual async Task<GetColoursForEditOutput> GetColoursForEdit(EntityDto input)
    {
        var colours = await _coloursRepository.FirstOrDefaultAsync(input.Id);

        var output = new GetColoursForEditOutput
        {
            Colours = ObjectMapper.Map<CreateOrEditColoursDto>(colours),
        };

        return output;
    }

    public virtual async Task CreateOrEdit(CreateOrEditColoursDto input)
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

    [AbpAuthorize(AppPermissions.Pages_Colours_Create)]
    protected virtual async Task Create(CreateOrEditColoursDto input)
    {
        var colours = ObjectMapper.Map<Colours>(input);

        if (AbpSession.TenantId != null)
        {
            colours.TenantId = (int)AbpSession.TenantId;
        }

        await _coloursRepository.InsertAsync(colours);
    }

    [AbpAuthorize(AppPermissions.Pages_Colours_Edit)]
    protected virtual async Task Update(CreateOrEditColoursDto input)
    {
        var colours = await _coloursRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, colours);
    }

    [AbpAuthorize(AppPermissions.Pages_Colours_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        await _coloursRepository.DeleteAsync(input.Id);
    }

    public virtual async Task<FileDto> GetColoursToExcel(GetAllColoursForExcelInput input)
    {
        var filteredColours = (await _coloursRepository.GetAllReadonlyAsync())
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e => false || e.colour.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.colourFilter),
                e => e.colour.Contains(input.colourFilter)
            )
            .WhereIf(input.MinrgbFilter != null, e => e.rgb >= input.MinrgbFilter)
            .WhereIf(input.MaxrgbFilter != null, e => e.rgb <= input.MaxrgbFilter)
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            )
            .WhereIf(
                input.specialFilter.HasValue && input.specialFilter > -1,
                e =>
                    (input.specialFilter == 1 && e.special)
                    || (input.specialFilter == 0 && !e.special)
            );

        var query = (
            from o in filteredColours
            select new GetColoursForViewDto()
            {
                Colours = new ColoursDto
                {
                    //   id = o.Id,
                    colour = o.colour,
                    rgb = o.rgb,
                    deleted = o.deleted,
                    special = o.special,
                    last_update = BitConverter.ToString(o.last_update),
                    Id = o.Id,
                },
            }
        );

        var coloursListDtos = await query.ToListAsync();

        return _coloursExcelExporter.ExportToFile(coloursListDtos, input.SelectedColumns);
    }

    public async Task<List<string>> GetColoursExcelColumnsToExcel()
    {
        return await Task.FromResult(EntityExportHelper.GetEntityColumnNames<ColoursDto>());
    }

    public async Task<List<ColoursDto>> GetAllColours()
    {
        var query = await _coloursRepository.GetAll().Where(x => !x.deleted).ToListAsync();
        var Result = ObjectMapper.Map<List<ColoursDto>>(query);
        return Result;
    }
}
