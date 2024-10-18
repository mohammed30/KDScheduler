using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Maui.Models.Login
{
    public class ForgotPasswordModel
    {
        [EmailAddress]
        [Required]
        public string EmailAddress { get; set; }
    }
}
