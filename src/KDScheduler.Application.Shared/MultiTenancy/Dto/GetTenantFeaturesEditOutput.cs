using System.Collections.Generic;
using Abp.Application.Services.Dto;
using KDScheduler.Editions.Dto;

namespace KDScheduler.MultiTenancy.Dto
{
    public class GetTenantFeaturesEditOutput
    {
        public List<NameValueDto> FeatureValues { get; set; }

        public List<FlatFeatureDto> Features { get; set; }
    }
}