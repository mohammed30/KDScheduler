using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Authorization.Users.Dto
{
    public class ChangeUserLanguageDto
    {
        [Required]
        public string LanguageName { get; set; }
    }
}
