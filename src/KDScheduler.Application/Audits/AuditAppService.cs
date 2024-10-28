using System;
using System.Linq;
using System.Linq.Dynamic.Core;
using Abp.Linq.Extensions;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using KDScheduler.Audits.Exporting;
using KDScheduler.Audits.Dtos;
using KDScheduler.Dto;
using Abp.Application.Services.Dto;
using KDScheduler.Authorization;
using Abp.Extensions;
using Abp.Authorization;
using Microsoft.EntityFrameworkCore;
using Abp.UI;
using KDScheduler.Storage;
using KDScheduler.Exporting;

namespace KDScheduler.Audits
{
    [AbpAuthorize(AppPermissions.Pages_Audit)]
    public class AuditAppService : KDSchedulerAppServiceBase, IAuditAppService
    {
        private readonly IRepository<Audit> _auditRepository;
        private readonly IAuditExcelExporter _auditExcelExporter;

        public AuditAppService(IRepository<Audit> auditRepository, IAuditExcelExporter auditExcelExporter)
        {
            _auditRepository = auditRepository;
            _auditExcelExporter = auditExcelExporter;

        }

        public virtual async Task<PagedResultDto<GetAuditForViewDto>> GetAll(GetAllAuditInput input)
        {

            var filteredAudit = _auditRepository.GetAll()
                        .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false || e.fullname.Contains(input.Filter) || e.description.Contains(input.Filter) || e.fulldescription.Contains(input.Filter))
                        .WhereIf(input.MinidFilter != null, e => e.id >= input.MinidFilter)
                        .WhereIf(input.MaxidFilter != null, e => e.id <= input.MaxidFilter)
                        .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
                        .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
                        .WhereIf(input.MinplotidFilter != null, e => e.plotid >= input.MinplotidFilter)
                        .WhereIf(input.MaxplotidFilter != null, e => e.plotid <= input.MaxplotidFilter)
                        .WhereIf(input.MincallrefFilter != null, e => e.callref >= input.MincallrefFilter)
                        .WhereIf(input.MaxcallrefFilter != null, e => e.callref <= input.MaxcallrefFilter)
                        .WhereIf(input.MincalloffidFilter != null, e => e.calloffid >= input.MincalloffidFilter)
                        .WhereIf(input.MaxcalloffidFilter != null, e => e.calloffid <= input.MaxcalloffidFilter)
                        .WhereIf(input.MinstaffidFilter != null, e => e.staffid >= input.MinstaffidFilter)
                        .WhereIf(input.MaxstaffidFilter != null, e => e.staffid <= input.MaxstaffidFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.fullnameFilter), e => e.fullname.Contains(input.fullnameFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.descriptionFilter), e => e.description.Contains(input.descriptionFilter))
                        .WhereIf(input.MindateFilter != null, e => e.date >= input.MindateFilter)
                        .WhereIf(input.MaxdateFilter != null, e => e.date <= input.MaxdateFilter)
                        .WhereIf(input.MincustomeridFilter != null, e => e.customerid >= input.MincustomeridFilter)
                        .WhereIf(input.MaxcustomeridFilter != null, e => e.customerid <= input.MaxcustomeridFilter)
                        .WhereIf(input.MintypeFilter != null, e => e.type >= input.MintypeFilter)
                        .WhereIf(input.MaxtypeFilter != null, e => e.type <= input.MaxtypeFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.fulldescriptionFilter), e => e.fulldescription.Contains(input.fulldescriptionFilter));

            var pagedAndFilteredAudit = filteredAudit
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var audit = from o in pagedAndFilteredAudit
                        select new
                        {

                            o.id,
                            o.siteid,
                            o.plotid,
                            o.callref,
                            o.calloffid,
                            o.staffid,
                            o.fullname,
                            o.description,
                            o.date,
                            o.customerid,
                            o.type,
                            o.fulldescription,
                            Id = o.Id
                        };

            var totalCount = await filteredAudit.CountAsync();

            var dbList = await audit.ToListAsync();
            var results = new List<GetAuditForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetAuditForViewDto()
                {
                    Audit = new AuditDto
                    {

                        id = o.id,
                        siteid = o.siteid,
                        plotid = o.plotid,
                        callref = o.callref,
                        calloffid = o.calloffid,
                        staffid = o.staffid,
                        fullname = o.fullname,
                        description = o.description,
                        date = o.date,
                        customerid = o.customerid,
                        type = o.type,
                        fulldescription = o.fulldescription,
                        Id = o.Id,
                    }
                };

                results.Add(res);
            }

            return new PagedResultDto<GetAuditForViewDto>(
                totalCount,
                results
            );

        }

        public virtual async Task<GetAuditForViewDto> GetAuditForView(int id)
        {
            var audit = await _auditRepository.GetAsync(id);

            var output = new GetAuditForViewDto { Audit = ObjectMapper.Map<AuditDto>(audit) };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Audit_Edit)]
        public virtual async Task<GetAuditForEditOutput> GetAuditForEdit(EntityDto input)
        {
            var audit = await _auditRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetAuditForEditOutput { Audit = ObjectMapper.Map<CreateOrEditAuditDto>(audit) };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditAuditDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Audit_Create)]
        protected virtual async Task Create(CreateOrEditAuditDto input)
        {
            var audit = ObjectMapper.Map<Audit>(input);

            if (AbpSession.TenantId != null)
            {
                audit.TenantId = (int)AbpSession.TenantId;
            }

            await _auditRepository.InsertAsync(audit);

        }

        [AbpAuthorize(AppPermissions.Pages_Audit_Edit)]
        protected virtual async Task Update(CreateOrEditAuditDto input)
        {
            var audit = await _auditRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, audit);

        }

        [AbpAuthorize(AppPermissions.Pages_Audit_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _auditRepository.DeleteAsync(input.Id);
        }

        public virtual async Task<FileDto> GetAuditToExcel(GetAllAuditForExcelInput input)
        {

            var filteredAudit = (await _auditRepository.GetAllReadonlyAsync())
                        .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false || e.fullname.Contains(input.Filter) || e.description.Contains(input.Filter) || e.fulldescription.Contains(input.Filter))
                        .WhereIf(input.MinidFilter != null, e => e.id >= input.MinidFilter)
                        .WhereIf(input.MaxidFilter != null, e => e.id <= input.MaxidFilter)
                        .WhereIf(input.MinsiteidFilter != null, e => e.siteid >= input.MinsiteidFilter)
                        .WhereIf(input.MaxsiteidFilter != null, e => e.siteid <= input.MaxsiteidFilter)
                        .WhereIf(input.MinplotidFilter != null, e => e.plotid >= input.MinplotidFilter)
                        .WhereIf(input.MaxplotidFilter != null, e => e.plotid <= input.MaxplotidFilter)
                        .WhereIf(input.MincallrefFilter != null, e => e.callref >= input.MincallrefFilter)
                        .WhereIf(input.MaxcallrefFilter != null, e => e.callref <= input.MaxcallrefFilter)
                        .WhereIf(input.MincalloffidFilter != null, e => e.calloffid >= input.MincalloffidFilter)
                        .WhereIf(input.MaxcalloffidFilter != null, e => e.calloffid <= input.MaxcalloffidFilter)
                        .WhereIf(input.MinstaffidFilter != null, e => e.staffid >= input.MinstaffidFilter)
                        .WhereIf(input.MaxstaffidFilter != null, e => e.staffid <= input.MaxstaffidFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.fullnameFilter), e => e.fullname.Contains(input.fullnameFilter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.descriptionFilter), e => e.description.Contains(input.descriptionFilter))
                        .WhereIf(input.MindateFilter != null, e => e.date >= input.MindateFilter)
                        .WhereIf(input.MaxdateFilter != null, e => e.date <= input.MaxdateFilter)
                        .WhereIf(input.MincustomeridFilter != null, e => e.customerid >= input.MincustomeridFilter)
                        .WhereIf(input.MaxcustomeridFilter != null, e => e.customerid <= input.MaxcustomeridFilter)
                        .WhereIf(input.MintypeFilter != null, e => e.type >= input.MintypeFilter)
                        .WhereIf(input.MaxtypeFilter != null, e => e.type <= input.MaxtypeFilter)
                        .WhereIf(!string.IsNullOrWhiteSpace(input.fulldescriptionFilter), e => e.fulldescription.Contains(input.fulldescriptionFilter));

            var query = (from o in filteredAudit
                         select new GetAuditForViewDto()
                         {
                             Audit = new AuditDto
                             {
                                 id = o.id,
                                 siteid = o.siteid,
                                 plotid = o.plotid,
                                 callref = o.callref,
                                 calloffid = o.calloffid,
                                 staffid = o.staffid,
                                 fullname = o.fullname,
                                 description = o.description,
                                 date = o.date,
                                 customerid = o.customerid,
                                 type = o.type,
                                 fulldescription = o.fulldescription,
                                 Id = o.Id
                             }
                         });

            var auditListDtos = await query.ToListAsync();

            return _auditExcelExporter.ExportToFile(auditListDtos, input.SelectedColumns);
        }

        public async Task<List<string>> GetAuditExcelColumnsToExcel()
        {
            return await Task.FromResult(EntityExportHelper.GetEntityColumnNames<AuditDto>());
        }

    }
}