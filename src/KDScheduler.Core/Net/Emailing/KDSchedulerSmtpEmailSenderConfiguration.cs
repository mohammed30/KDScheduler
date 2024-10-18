using Abp.Configuration;
using Abp.Net.Mail;
using Abp.Net.Mail.Smtp;
using Abp.Runtime.Security;

namespace KDScheduler.Net.Emailing
{
    public class KDSchedulerSmtpEmailSenderConfiguration : SmtpEmailSenderConfiguration
    {
        public KDSchedulerSmtpEmailSenderConfiguration(ISettingManager settingManager) : base(settingManager)
        {

        }

        public override string Password => SimpleStringCipher.Instance.Decrypt(GetNotEmptySettingValue(EmailSettingNames.Smtp.Password));
    }
}