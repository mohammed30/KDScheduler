using Abp.AspNetCore.Mvc.Authorization;
using KDScheduler.Authorization.Users.Profile;
using KDScheduler.Graphics;
using KDScheduler.Storage;

namespace KDScheduler.Web.Controllers
{
    [AbpMvcAuthorize]
    public class ProfileController : ProfileControllerBase
    {
        public ProfileController(
            ITempFileCacheManager tempFileCacheManager,
            IProfileAppService profileAppService,
            IImageValidator imageValidator) :
            base(tempFileCacheManager, profileAppService, imageValidator)
        {
        }
    }
}