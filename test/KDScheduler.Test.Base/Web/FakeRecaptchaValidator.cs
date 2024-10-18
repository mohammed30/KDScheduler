using System.Threading.Tasks;
using KDScheduler.Security.Recaptcha;

namespace KDScheduler.Test.Base.Web
{
    public class FakeRecaptchaValidator : IRecaptchaValidator
    {
        public Task ValidateAsync(string captchaResponse)
        {
            return Task.CompletedTask;
        }
    }
}
