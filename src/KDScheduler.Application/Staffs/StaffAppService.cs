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
using KDScheduler.Authorization.Users;
using KDScheduler.CallOffs;
using KDScheduler.Staffs.Dtos;
using Microsoft.EntityFrameworkCore;
using SkiaSharp;

namespace KDScheduler.Staffs;

[AbpAuthorize(AppPermissions.Pages_Staff)]
public class StaffAppService : KDSchedulerAppServiceBase, IStaffAppService
{
    private readonly IRepository<Staff> _staffRepository;
    private readonly IRepository<CallOff> _callOffRepository;
    private readonly UserManager _userManager;
    public StaffAppService(
        IRepository<Staff> staffRepository,
        UserManager userManager,
        IRepository<CallOff> callOffRepository
    )
    {
        _staffRepository = staffRepository;
        _callOffRepository = callOffRepository;
        _userManager = userManager;
    }

    public virtual async Task<PagedResultDto<GetStaffForViewDto>> GetAll(GetAllStaffInput input)
    {
        var filteredStaff = _staffRepository
            .GetAll()
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    false
                    || e.firstname.Contains(input.Filter)
                    || e.lastname.Contains(input.Filter)
                    || e.fullname.Contains(input.Filter)
                    || e.mobile.Contains(input.Filter)
                    || e.email.Contains(input.Filter)
                    || e.payrole_ref.Contains(input.Filter)
                    || e.position.Contains(input.Filter)
                    || e.username.Contains(input.Filter)
                    || e.password.Contains(input.Filter)
                    || e.title.Contains(input.Filter)
                    || e.initials.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.firstnameFilter),
                e => e.firstname.Contains(input.firstnameFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.lastnameFilter),
                e => e.lastname.Contains(input.lastnameFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.fullnameFilter),
                e => e.fullname.Contains(input.fullnameFilter)
            )
            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.mobileFilter),
                e => e.mobile.Contains(input.mobileFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.emailFilter),
                e => e.email.Contains(input.emailFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.payrole_refFilter),
                e => e.payrole_ref.Contains(input.payrole_refFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.positionFilter),
                e => e.position.Contains(input.positionFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.usernameFilter),
                e => e.username.Contains(input.usernameFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.passwordFilter),
                e => e.password.Contains(input.passwordFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.titleFilter),
                e => e.title.Contains(input.titleFilter)
            )
            .WhereIf(
                input.MinapplicatorFilter != null,
                e => e.applicator >= input.MinapplicatorFilter
            )
            .WhereIf(
                input.MaxapplicatorFilter != null,
                e => e.applicator <= input.MaxapplicatorFilter
            )
            .WhereIf(input.MinadminFilter != null, e => e.admin >= input.MinadminFilter)
            .WhereIf(input.MaxadminFilter != null, e => e.admin <= input.MaxadminFilter)
            .WhereIf(input.MinholidaysFilter != null, e => e.holidays >= input.MinholidaysFilter)
            .WhereIf(input.MaxholidaysFilter != null, e => e.holidays <= input.MaxholidaysFilter)
            .WhereIf(
                input.Minholidays_bookedFilter != null,
                e => e.holidays_booked >= input.Minholidays_bookedFilter
            )
            .WhereIf(
                input.Maxholidays_bookedFilter != null,
                e => e.holidays_booked <= input.Maxholidays_bookedFilter
            )
            .WhereIf(
                input.Minholidays_illFilter != null,
                e => e.holidays_ill >= input.Minholidays_illFilter
            )
            .WhereIf(
                input.Maxholidays_illFilter != null,
                e => e.holidays_ill <= input.Maxholidays_illFilter
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.initialsFilter),
                e => e.initials.Contains(input.initialsFilter)
            )
            .WhereIf(input.MinstartedFilter != null, e => e.started >= input.MinstartedFilter)
            .WhereIf(input.MaxstartedFilter != null, e => e.started <= input.MaxstartedFilter)
            .WhereIf(input.MinendedFilter != null, e => e.ended >= input.MinendedFilter)
            .WhereIf(input.MaxendedFilter != null, e => e.ended <= input.MaxendedFilter)
            .WhereIf(input.MinwageFilter != null, e => e.wage >= input.MinwageFilter)
            .WhereIf(input.MaxwageFilter != null, e => e.wage <= input.MaxwageFilter)
            .WhereIf(input.MinwagetypeFilter != null, e => e.wagetype >= input.MinwagetypeFilter)
            .WhereIf(input.MaxwagetypeFilter != null, e => e.wagetype <= input.MaxwagetypeFilter)
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            );

        var pagedAndFilteredStaff = filteredStaff.OrderBy(input.Sorting ?? "id asc").PageBy(input);

        var staff =
            from o in pagedAndFilteredStaff
            select new
            {
                o.Id,
                o.firstname,
                o.lastname,
                o.fullname,
                o.status,
                o.mobile,
                o.email,
                o.payrole_ref,
                o.position,
                o.username,
                o.password,
                o.title,
                o.applicator,
                o.admin,
                o.holidays,
                o.holidays_booked,
                o.holidays_ill,
                o.initials,
                o.started,
                o.ended,
                o.wage,
                o.wagetype,
                o.deleted,
            };

        var totalCount = await filteredStaff.CountAsync();

        var dbList = await staff.ToListAsync();
        var results = new List<GetStaffForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetStaffForViewDto()
            {
                Staff = new StaffDto
                {
                    Id = o.Id,
                    firstname = o.firstname,
                    lastname = o.lastname,
                    fullname = o.fullname,
                    status = o.status,
                    mobile = o.mobile,
                    email = o.email,
                    payrole_ref = o.payrole_ref,
                    position = o.position,
                    username = o.username,
                    password = o.password,
                    title = o.title,
                    applicator = o.applicator,
                    admin = o.admin,
                    holidays = o.holidays,
                    holidays_booked = o.holidays_booked,
                    holidays_ill = o.holidays_ill,
                    initials = o.initials,
                    started = o.started,
                    ended = o.ended,
                    wage = o.wage,
                    wagetype = o.wagetype,
                    deleted = o.deleted,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetStaffForViewDto>(totalCount, results);
    }

    public virtual async Task<GetStaffForViewDto> GetStaffForView(int id)
    {
        var staff = await _staffRepository.GetAsync(id);

        var output = new GetStaffForViewDto { Staff = ObjectMapper.Map<StaffDto>(staff) };

        return output;
    }

    [AbpAuthorize(AppPermissions.Pages_Staff_Edit)]
    public virtual async Task<GetStaffForEditOutput> GetStaffForEdit(EntityDto input)
    {
        var staff = await _staffRepository.FirstOrDefaultAsync(input.Id);

        var output = new GetStaffForEditOutput
        {
            Staff = ObjectMapper.Map<CreateOrEditStaffDto>(staff),
        };

        return output;
    }

    [AbpAuthorize(AppPermissions.Pages_Staff_Edit)]
    public virtual async Task<GetStaffForEditOutput> GetStaffForEditByUserId(EntityDto<long> input)
    {
        var staff =await _staffRepository.FirstOrDefaultAsync(staff => staff.UserId == input.Id);
        var output = new GetStaffForEditOutput
        {
            Staff = ObjectMapper.Map<CreateOrEditStaffDto>(staff),
        };

        return output;
    }

    public virtual async Task CreateOrEdit(CreateOrEditStaffDto input)
    {
        try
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
        catch (Exception ex)
        {
            Console.WriteLine($"An error occurred: {ex.Message}");
        }

    }

    [AbpAuthorize(AppPermissions.Pages_Staff_Create)]
    protected virtual async Task Create(CreateOrEditStaffDto input)
    {
        var staff = ObjectMapper.Map<Staff>(input);
       
       
            if (AbpSession.TenantId != null)
            {
                staff.TenantId = (int)AbpSession.TenantId;
            }
            var user = _userManager.FindByEmailAsync(input.email);
            staff.UserId = user.Result.Id;
        
           var a= await _staffRepository.InsertAndGetIdAsync(staff);
       

       
    }

     [AbpAuthorize(AppPermissions.Pages_Staff_Edit)]
    protected virtual async Task Update(CreateOrEditStaffDto input)
    {
        try
        {
            var staff = await _staffRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, staff);
            await _staffRepository.UpdateAsync(staff);
        }
        catch (Exception ex)
        {

            Console.WriteLine($"An error occurred: {ex.Message}");

        }
    }

    [AbpAuthorize(AppPermissions.Pages_Staff_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        try
        {
            var staff = await _staffRepository.FirstOrDefaultAsync((int)input.Id);
            staff.deleted = true;
            await _staffRepository.UpdateAsync(staff);

        }
        catch (Exception ex)
        {
            Console.WriteLine($"An error occurred: {ex.Message}");
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Staff_Delete)]
    public virtual async Task DeleteByUserId(EntityDto<long> input)
    {
         var staff = _staffRepository.FirstOrDefault(staff => staff.UserId == input.Id);
        staff.deleted = true;
        await _staffRepository.UpdateAsync(staff);
    }

    public async Task<List<StaffDto>> GetApplicators()
    {
        var staffList = await _staffRepository
            .GetAll()
            .Where(s => s.applicator > 0 && s.deleted == false)
            .OrderBy(s => s.applicator == 4 ? 1 : 0)
            .ThenBy(s => s.admin != 0 ? 1 : 0)
            .ThenBy(s => s.applicator)
            .ThenBy(s => s.lastname)
            .Select(item => new StaffDto
            {
                Id = item.Id,
                wage = item.wage,
                admin = item.admin,
                ended = item.ended,
                status = item.status,
                deleted = item.deleted,
                started = item.started,
                holidays = item.holidays,
                wagetype = item.wagetype,
                email = item.email.Trim(),
                title = item.title.Trim(),
                mobile = item.mobile.Trim(),
                applicator = item.applicator,
                lastname = item.lastname.Trim(),
                fullname = item.fullname.Trim(),
                username = item.username.Trim(),
                initials = item.initials.Trim(),
                password = item.password.Trim(),
                position = item.position.Trim(),
                firstname = item.firstname.Trim(),
                holidays_ill = item.holidays_ill,
                payrole_ref = item.payrole_ref.Trim(),
                holidays_booked = item.holidays_booked,
            })
            .ToListAsync();

        // Project into StaffDto with colors
        return staffList;
    }
}
