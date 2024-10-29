using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using Abp.UI;
using KDScheduler.Authorization;
using KDScheduler.Dto;
using KDScheduler.Exporting;
using KDScheduler.Staff_holidays.Dtos;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Staff_holidays
{
    [AbpAuthorize(AppPermissions.Pages_Staff_holiday)]
    public class Staff_holidayAppService : KDSchedulerAppServiceBase, IStaff_holidayAppService
    {
        private readonly IRepository<Staff_holiday> _staff_holidayRepository;

        public Staff_holidayAppService(IRepository<Staff_holiday> staff_holidayRepository)
        {
            _staff_holidayRepository = staff_holidayRepository;
        }

        public virtual async Task<PagedResultDto<GetStaff_holidayForViewDto>> GetAll(
            GetAllStaff_holidayInput input
        )
        {
            var filteredStaff_holiday = _staff_holidayRepository
                .GetAll()
                .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false)
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(input.MinstaffidFilter != null, e => e.staffid >= input.MinstaffidFilter)
                .WhereIf(input.MaxstaffidFilter != null, e => e.staffid <= input.MaxstaffidFilter)
                .WhereIf(
                    input.MinfromdateFilter != null,
                    e => e.fromdate >= input.MinfromdateFilter
                )
                .WhereIf(
                    input.MaxfromdateFilter != null,
                    e => e.fromdate <= input.MaxfromdateFilter
                )
                .WhereIf(input.MintodateFilter != null, e => e.todate >= input.MintodateFilter)
                .WhereIf(input.MaxtodateFilter != null, e => e.todate <= input.MaxtodateFilter)
                .WhereIf(
                    input.MinbankholidayidFilter != null,
                    e => e.bankholidayid >= input.MinbankholidayidFilter
                )
                .WhereIf(
                    input.MaxbankholidayidFilter != null,
                    e => e.bankholidayid <= input.MaxbankholidayidFilter
                )
                .WhereIf(input.MintypeFilter != null, e => e.type >= input.MintypeFilter)
                .WhereIf(input.MaxtypeFilter != null, e => e.type <= input.MaxtypeFilter)
                .WhereIf(
                    input.deletedFilter.HasValue && input.deletedFilter > -1,
                    e =>
                        (input.deletedFilter == 1 && e.deleted)
                        || (input.deletedFilter == 0 && !e.deleted)
                )
                .WhereIf(input.MinperiodFilter != null, e => e.period >= input.MinperiodFilter)
                .WhereIf(input.MaxperiodFilter != null, e => e.period <= input.MaxperiodFilter);

            var pagedAndFilteredStaff_holiday = filteredStaff_holiday
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var staff_holiday =
                from o in pagedAndFilteredStaff_holiday
                select new
                {
                    o.Id,
                    o.staffid,
                    o.fromdate,
                    o.todate,
                    o.bankholidayid,
                    o.type,
                    o.deleted,
                    o.period,
                };

            var totalCount = await filteredStaff_holiday.CountAsync();

            var dbList = await staff_holiday.ToListAsync();
            var results = new List<GetStaff_holidayForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetStaff_holidayForViewDto()
                {
                    Staff_holiday = new Staff_holidayDto
                    {
                        id = o.Id,
                        staffid = o.staffid,
                        fromdate = o.fromdate,
                        todate = o.todate,
                        bankholidayid = o.bankholidayid,
                        type = o.type,
                        deleted = o.deleted,
                        period = o.period,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetStaff_holidayForViewDto>(totalCount, results);
        }

        public virtual async Task<GetStaff_holidayForViewDto> GetStaff_holidayForView(int id)
        {
            var staff_holiday = await _staff_holidayRepository.GetAsync(id);

            var output = new GetStaff_holidayForViewDto
            {
                Staff_holiday = ObjectMapper.Map<Staff_holidayDto>(staff_holiday),
            };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Staff_holiday_Edit)]
        public virtual async Task<GetStaff_holidayForEditOutput> GetStaff_holidayForEdit(
            EntityDto input
        )
        {
            var staff_holiday = await _staff_holidayRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetStaff_holidayForEditOutput
            {
                Staff_holiday = ObjectMapper.Map<CreateOrEditStaff_holidayDto>(staff_holiday),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditStaff_holidayDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Staff_holiday_Create)]
        protected virtual async Task Create(CreateOrEditStaff_holidayDto input)
        {
            var staff_holiday = ObjectMapper.Map<Staff_holiday>(input);

            if (AbpSession.TenantId != null)
            {
                staff_holiday.TenantId = (int)AbpSession.TenantId;
            }

            await _staff_holidayRepository.InsertAsync(staff_holiday);
        }

        [AbpAuthorize(AppPermissions.Pages_Staff_holiday_Edit)]
        protected virtual async Task Update(CreateOrEditStaff_holidayDto input)
        {
            var staff_holiday = await _staff_holidayRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, staff_holiday);
        }

        [AbpAuthorize(AppPermissions.Pages_Staff_holiday_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _staff_holidayRepository.DeleteAsync(input.Id);
        }
    }
}
