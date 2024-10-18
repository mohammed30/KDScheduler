using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Localization.Dto
{
    public class CreateOrUpdateLanguageInput
    {
        [Required]
        public ApplicationLanguageEditDto Language { get; set; }
    }
}