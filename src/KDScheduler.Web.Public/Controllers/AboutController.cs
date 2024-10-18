using Microsoft.AspNetCore.Mvc;
using KDScheduler.Web.Controllers;

namespace KDScheduler.Web.Public.Controllers
{
    public class AboutController : KDSchedulerControllerBase
    {
        public ActionResult Index()
        {
            return View();
        }
    }
}