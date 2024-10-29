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
using KDScheduler.Jobs.Dtos;
using KDScheduler.Storage;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Jobs
{
    [AbpAuthorize(AppPermissions.Pages_Job)]
    public class JobAppService : KDSchedulerAppServiceBase, IJobAppService
    {
        private readonly IRepository<Job> _jobRepository;

        public JobAppService(IRepository<Job> jobRepository)
        {
            _jobRepository = jobRepository;
        }

        public virtual async Task<PagedResultDto<GetJobForViewDto>> GetAll(GetAllJobInput input)
        {
            var filteredJob = _jobRepository
                .GetAll()
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.Filter),
                    e => false || e.@ref.Contains(input.Filter) || e.notes.Contains(input.Filter)
                )
                .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
                .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
                .WhereIf(
                    input.Mindate_dueFilter != null,
                    e => e.date_due >= input.Mindate_dueFilter
                )
                .WhereIf(
                    input.Maxdate_dueFilter != null,
                    e => e.date_due <= input.Maxdate_dueFilter
                )
                .WhereIf(
                    input.Mindate_enteredFilter != null,
                    e => e.date_entered >= input.Mindate_enteredFilter
                )
                .WhereIf(
                    input.Maxdate_enteredFilter != null,
                    e => e.date_entered <= input.Maxdate_enteredFilter
                )
                .WhereIf(
                    input.Mindate_completeFilter != null,
                    e => e.date_complete >= input.Mindate_completeFilter
                )
                .WhereIf(
                    input.Maxdate_completeFilter != null,
                    e => e.date_complete <= input.Maxdate_completeFilter
                )
                .WhereIf(
                    input.Minbooked_byFilter != null,
                    e => e.booked_by >= input.Minbooked_byFilter
                )
                .WhereIf(
                    input.Maxbooked_byFilter != null,
                    e => e.booked_by <= input.Maxbooked_byFilter
                )
                .WhereIf(
                    input.Minstaff_nominatedFilter != null,
                    e => e.staff_nominated >= input.Minstaff_nominatedFilter
                )
                .WhereIf(
                    input.Maxstaff_nominatedFilter != null,
                    e => e.staff_nominated <= input.Maxstaff_nominatedFilter
                )
                .WhereIf(
                    input.Minstaff_completedFilter != null,
                    e => e.staff_completed >= input.Minstaff_completedFilter
                )
                .WhereIf(
                    input.Maxstaff_completedFilter != null,
                    e => e.staff_completed <= input.Maxstaff_completedFilter
                )
                .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
                .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.refFilter),
                    e => e.@ref.Contains(input.refFilter)
                )
                .WhereIf(
                    !string.IsNullOrWhiteSpace(input.notesFilter),
                    e => e.notes.Contains(input.notesFilter)
                );

            var pagedAndFilteredJob = filteredJob.OrderBy(input.Sorting ?? "id asc").PageBy(input);

            var job =
                from o in pagedAndFilteredJob
                select new
                {
                    o.Id,
                    o.date_due,
                    o.date_entered,
                    o.date_complete,
                    o.booked_by,
                    o.staff_nominated,
                    o.staff_completed,
                    o.status,
                    o.@ref,
                    o.notes,
                };

            var totalCount = await filteredJob.CountAsync();

            var dbList = await job.ToListAsync();
            var results = new List<GetJobForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetJobForViewDto()
                {
                    Job = new JobDto
                    {
                        id = o.Id,
                        date_due = o.date_due,
                        date_entered = o.date_entered,
                        date_complete = o.date_complete,
                        booked_by = o.booked_by,
                        staff_nominated = o.staff_nominated,
                        staff_completed = o.staff_completed,
                        status = o.status,
                        @ref = o.@ref,
                        notes = o.notes,
                        Id = o.Id,
                    },
                };

                results.Add(res);
            }

            return new PagedResultDto<GetJobForViewDto>(totalCount, results);
        }

        public virtual async Task<GetJobForViewDto> GetJobForView(int id)
        {
            var job = await _jobRepository.GetAsync(id);

            var output = new GetJobForViewDto { Job = ObjectMapper.Map<JobDto>(job) };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Job_Edit)]
        public virtual async Task<GetJobForEditOutput> GetJobForEdit(EntityDto input)
        {
            var job = await _jobRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetJobForEditOutput
            {
                Job = ObjectMapper.Map<CreateOrEditJobDto>(job),
            };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditJobDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Job_Create)]
        protected virtual async Task Create(CreateOrEditJobDto input)
        {
            var job = ObjectMapper.Map<Job>(input);

            if (AbpSession.TenantId != null)
            {
                job.TenantId = (int)AbpSession.TenantId;
            }

            await _jobRepository.InsertAsync(job);
        }

        [AbpAuthorize(AppPermissions.Pages_Job_Edit)]
        protected virtual async Task Update(CreateOrEditJobDto input)
        {
            var job = await _jobRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, job);
        }

        [AbpAuthorize(AppPermissions.Pages_Job_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _jobRepository.DeleteAsync(input.Id);
        }
    }
}
