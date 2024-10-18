using Abp.AutoMapper;
using KDScheduler.Authorization.Users.Dto;

namespace KDScheduler.Maui.Models.User
{
    [AutoMapFrom(typeof(UserListDto))]
    public class UserListModel : UserListDto
    {
        public string Photo { get; set; }

        public string FullName => Name + " " + Surname;
    }
}
