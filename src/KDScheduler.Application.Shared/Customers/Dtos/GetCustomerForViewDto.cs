using KDScheduler.Calloffs.Dtos;
using KDScheduler.Sites.Dtos;

namespace KDScheduler.Customers.Dtos
{
    public class GetCustomerForViewDto
    {
        public CustomerDto Customer { get; set; }
        public SiteDto Site { get; set; }
        public CalloffDto Calloff { get; set; }
        public string CustomerStatus { get; set; }
    }
}
