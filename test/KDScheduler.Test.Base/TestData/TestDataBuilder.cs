using KDScheduler.EntityFrameworkCore;

namespace KDScheduler.Test.Base.TestData
{
    public class TestDataBuilder
    {
        private readonly KDSchedulerDbContext _context;
        private readonly int _tenantId;

        public TestDataBuilder(KDSchedulerDbContext context, int tenantId)
        {
            _context = context;
            _tenantId = tenantId;
        }

        public void Create()
        {
            new TestOrganizationUnitsBuilder(_context, _tenantId).Create();
            new TestSubscriptionPaymentBuilder(_context, _tenantId).Create();
            new TestEditionsBuilder(_context).Create();

            _context.SaveChanges();
        }
    }
}
