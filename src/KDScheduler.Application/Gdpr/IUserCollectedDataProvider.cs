using System.Collections.Generic;
using System.Threading.Tasks;
using Abp;
using KDScheduler.Dto;

namespace KDScheduler.Gdpr
{
    public interface IUserCollectedDataProvider
    {
        Task<List<FileDto>> GetFiles(UserIdentifier user);
    }
}
