using Microsoft.AspNetCore.Mvc;
using KDScheduler.Web.Controllers;

namespace KDScheduler.Web.Public.Controllers
{
    public class HomeController : KDSchedulerControllerBase
    {
        public ActionResult Index()
        {
            return View();
        }
    }
}