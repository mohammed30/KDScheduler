using System.Data.Common;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.EntityFrameworkCore
{
    public static class KDSchedulerDbContextConfigurer
    {
        public static void Configure(DbContextOptionsBuilder<KDSchedulerDbContext> builder, string connectionString)
        {
            builder.UseSqlServer(connectionString);
        }

        public static void Configure(DbContextOptionsBuilder<KDSchedulerDbContext> builder, DbConnection connection)
        {
            builder.UseSqlServer(connection);
        }
    }
}