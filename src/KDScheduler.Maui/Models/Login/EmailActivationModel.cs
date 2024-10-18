using System.ComponentModel.DataAnnotations;
using KDScheduler.Validation;

namespace KDScheduler.Maui.Models.Login
{
    public class EmailActivationModel
    {
        [Required]
        [EmailAddress]
        public string EmailAddress { get; set; }
    }
}
