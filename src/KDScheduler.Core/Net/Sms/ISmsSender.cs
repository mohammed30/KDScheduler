using System.Threading.Tasks;

namespace KDScheduler.Net.Sms
{
    public interface ISmsSender
    {
        Task SendAsync(string number, string message);
    }
}