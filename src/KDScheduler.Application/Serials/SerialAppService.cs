using System;
using System.Linq;
using System.Linq.Dynamic.Core;
using Abp.Linq.Extensions;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using KDScheduler.Serials.Dtos;
using KDScheduler.Dto;
using Abp.Application.Services.Dto;
using KDScheduler.Authorization;
using Abp.Extensions;
using Abp.Authorization;
using Microsoft.EntityFrameworkCore;
using Abp.UI;
using KDScheduler.Storage;
using KDScheduler.Exporting;

namespace KDScheduler.Serials
{
    [AbpAuthorize(AppPermissions.Pages_Serial)]
    public class SerialAppService : KDSchedulerAppServiceBase, ISerialAppService
    {
        private readonly IRepository<Serial> _serialRepository;

        public SerialAppService(IRepository<Serial> serialRepository)
        {
            _serialRepository = serialRepository;

        }

        public virtual async Task<PagedResultDto<GetSerialForViewDto>> GetAll(GetAllSerialInput input)
        {

            var filteredSerial = _serialRepository.GetAll()
                        .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), e => false || e.keyname.Contains(input.Filter))
                        .WhereIf(!string.IsNullOrWhiteSpace(input.keynameFilter), e => e.keyname.Contains(input.keynameFilter))
                        .WhereIf(input.MinvalueFilter != null, e => e.value >= input.MinvalueFilter)
                        .WhereIf(input.MaxvalueFilter != null, e => e.value <= input.MaxvalueFilter);

            var pagedAndFilteredSerial = filteredSerial
                .OrderBy(input.Sorting ?? "id asc")
                .PageBy(input);

            var serial = from o in pagedAndFilteredSerial
                         select new
                         {

                             o.keyname,
                             o.value,
                             Id = o.Id
                         };

            var totalCount = await filteredSerial.CountAsync();

            var dbList = await serial.ToListAsync();
            var results = new List<GetSerialForViewDto>();

            foreach (var o in dbList)
            {
                var res = new GetSerialForViewDto()
                {
                    Serial = new SerialDto
                    {

                        keyname = o.keyname,
                        value = o.value,
                        Id = o.Id,
                    }
                };

                results.Add(res);
            }

            return new PagedResultDto<GetSerialForViewDto>(
                totalCount,
                results
            );

        }

        public virtual async Task<GetSerialForViewDto> GetSerialForView(int id)
        {
            var serial = await _serialRepository.GetAsync(id);

            var output = new GetSerialForViewDto { Serial = ObjectMapper.Map<SerialDto>(serial) };

            return output;
        }

        [AbpAuthorize(AppPermissions.Pages_Serial_Edit)]
        public virtual async Task<GetSerialForEditOutput> GetSerialForEdit(EntityDto input)
        {
            var serial = await _serialRepository.FirstOrDefaultAsync(input.Id);

            var output = new GetSerialForEditOutput { Serial = ObjectMapper.Map<CreateOrEditSerialDto>(serial) };

            return output;
        }

        public virtual async Task CreateOrEdit(CreateOrEditSerialDto input)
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

        [AbpAuthorize(AppPermissions.Pages_Serial_Create)]
        protected virtual async Task Create(CreateOrEditSerialDto input)
        {
            var serial = ObjectMapper.Map<Serial>(input);

            if (AbpSession.TenantId != null)
            {
                serial.TenantId = (int)AbpSession.TenantId;
            }

            await _serialRepository.InsertAsync(serial);

        }

        [AbpAuthorize(AppPermissions.Pages_Serial_Edit)]
        protected virtual async Task Update(CreateOrEditSerialDto input)
        {
            var serial = await _serialRepository.FirstOrDefaultAsync((int)input.Id);
            ObjectMapper.Map(input, serial);

        }

        [AbpAuthorize(AppPermissions.Pages_Serial_Delete)]
        public virtual async Task Delete(EntityDto input)
        {
            await _serialRepository.DeleteAsync(input.Id);
        }

    }
}