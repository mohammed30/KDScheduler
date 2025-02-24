using KDScheduler.Calloffs.Dtos;
using KDScheduler.Sites.Dtos;

namespace KDScheduler.CallOffs.Dtos
{
    public class GetCalloffForViewDto
    {
        public CalloffDto Calloff { get; set; }
        public SiteDto Site { get; set; }
    }
}
