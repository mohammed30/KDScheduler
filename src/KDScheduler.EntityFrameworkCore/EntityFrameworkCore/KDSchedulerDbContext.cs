using System.Text.Json;
using Abp.OpenIddict.Applications;
using Abp.OpenIddict.Authorizations;
using Abp.OpenIddict.EntityFrameworkCore;
using Abp.OpenIddict.Scopes;
using Abp.OpenIddict.Tokens;
using Abp.Zero.EntityFrameworkCore;
using KDScheduler.Audits;
using KDScheduler.Authorization.Delegation;
using KDScheduler.Authorization.Roles;
using KDScheduler.Authorization.Users;
using KDScheduler.CallOff_Report;
using KDScheduler.CallOffs;
using KDScheduler.CalloffServiceDeleted;
using KDScheduler.CallOffServicePath;
using KDScheduler.CallOffSnags;
using KDScheduler.Chat;
using KDScheduler.Colour;
using KDScheduler.Customers;
using KDScheduler.Editions;
using KDScheduler.ExtraProperties;
using KDScheduler.Friendships;
using KDScheduler.House_services;
using KDScheduler.Houses;
using KDScheduler.Jobs;
using KDScheduler.Maint_services;
using KDScheduler.Maint_sub_services;
using KDScheduler.MultiTenancy;
using KDScheduler.MultiTenancy.Accounting;
using KDScheduler.MultiTenancy.Payments;
using KDScheduler.Plot_colour;
using KDScheduler.Plot_service_deleteds;
using KDScheduler.Plot_services;
using KDScheduler.Plots;
using KDScheduler.Reminder;
using KDScheduler.Serials;
using KDScheduler.Site_Contacts;
using KDScheduler.Site_note;
using KDScheduler.Sites;
using KDScheduler.Staff_bankholidays;
using KDScheduler.Staff_holidays;
using KDScheduler.Staffs;
using KDScheduler.Storage;
using KDScheduler.VCallOff;
using KDScheduler.VCallOffService;
using KDScheduler.VScheduleCustomer;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.EntityFrameworkCore;

public class KDSchedulerDbContext
    : AbpZeroDbContext<Tenant, Role, User, KDSchedulerDbContext>,
        IOpenIddictDbContext
{
    public virtual DbSet<Staff_holiday> Staff_holiday { get; set; }

    public virtual DbSet<Staff_bankholiday> Staff_bankholiday { get; set; }

    public virtual DbSet<Staff> Staff { get; set; }

    public virtual DbSet<Site_notes> Site_notes { get; set; }

    public virtual DbSet<Site_Contact> Site_Contact { get; set; }

    public virtual DbSet<Site> Site { get; set; }

    public virtual DbSet<Serial> Serial { get; set; }

    public virtual DbSet<Reminders> Reminders { get; set; }

    public virtual DbSet<Plot_service_deleted> Plot_service_deleted { get; set; }

    public virtual DbSet<Plot_service> Plot_service { get; set; }

    public virtual DbSet<Plot_colours> Plot_colours { get; set; }

    public virtual DbSet<Plot> Plot { get; set; }

    public virtual DbSet<Maint_sub_service> Maint_sub_service { get; set; }

    public virtual DbSet<Maint_service> Maint_service { get; set; }

    public virtual DbSet<Job> Job { get; set; }

    public virtual DbSet<House_service> House_service { get; set; }

    public virtual DbSet<House> House { get; set; }

    public virtual DbSet<Customer> Customer { get; set; }

    public virtual DbSet<Colours> Colours { get; set; }

    public virtual DbSet<Audit> Audit { get; set; }

    public virtual DbSet<CallOff> Calloff { get; set; }

    /* Define an IDbSet for each entity of the application */

    public virtual DbSet<OpenIddictApplication> Applications { get; }

    public virtual DbSet<OpenIddictAuthorization> Authorizations { get; }

    public virtual DbSet<OpenIddictScope> Scopes { get; }

    public virtual DbSet<OpenIddictToken> Tokens { get; }

    public virtual DbSet<BinaryObject> BinaryObjects { get; set; }

    public virtual DbSet<Friendship> Friendships { get; set; }

    public virtual DbSet<ChatMessage> ChatMessages { get; set; }

    public virtual DbSet<SubscribableEdition> SubscribableEditions { get; set; }

    public virtual DbSet<SubscriptionPayment> SubscriptionPayments { get; set; }

    public virtual DbSet<SubscriptionPaymentProduct> SubscriptionPaymentProducts { get; set; }

    public virtual DbSet<Invoice> Invoices { get; set; }

    public virtual DbSet<UserDelegation> UserDelegations { get; set; }

    public virtual DbSet<RecentPassword> RecentPasswords { get; set; }
    public virtual DbSet<CallOffAndSnags> CallOffAndSnags { get; set; }
    public virtual DbSet<CallOffAndSnagPlot> CallOffAndSnagPlots { get; set; }

    //----------------------- Views ------------------------------------
    public DbSet<VCalloff> VCalloff { get; set; }
    public DbSet<CallOffService> CallOffService { get; set; }
    public DbSet<VSiteNotes> VSiteNotes { get; set; }
    public DbSet<VCalloffService> VCallOffServices { get; set; }
    public DbSet<VscheduleCustomer> VScheduleCustomer { get; set; }
    public DbSet<VCalloffServiceDeleted> VCallOffServiceDeleted { get; set; }
    public DbSet<CallOffReport> callOffReports { get; set; }

    public KDSchedulerDbContext(DbContextOptions<KDSchedulerDbContext> options)
        : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<VCalloff>(entity =>
        {
            entity.HasNoKey();
            entity.ToView("vcalloff");
        });
        modelBuilder.Entity<CallOffService>(entity =>
        {
            entity.HasNoKey();
            entity.Ignore(e => e.Id);
            entity.ToView("calloff_service");
        });

        modelBuilder.Entity<VSiteNotes>(entity =>
        {
            entity.HasNoKey();
            entity.ToView("vsite_notes");
        });
        modelBuilder.Entity<VCalloffServiceDeleted>(entity =>
        {
            entity.HasNoKey();
            entity.ToView("vcalloff_service_deleted");
        });

        modelBuilder.Entity<VCalloffService>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.LastUpdate).IsRowVersion();
            entity.Property(x => x.UnitCost).HasColumnType("DECIMAL(18,2)");

            entity.ToView("vcalloff_service");
        });

        modelBuilder.Entity<VscheduleCustomer>(entity =>
        {
            entity.HasKey(vc => vc.CustomerId);
            entity.ToView("vschedule_customers");
        });

        modelBuilder.Entity<Staff_holiday>(s =>
        {
            s.HasIndex(e => new { e.TenantId });
            s.HasKey(x => x.Id);
        });

        modelBuilder.Entity<Staff_bankholiday>(s =>
        {
            s.HasIndex(e => new { e.TenantId });
            s.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Staff>(s =>
        {
            s.HasIndex(e => e.TenantId);
            s.HasKey(x => x.Id);
            s.HasOne(x => x.Users).WithOne(x => x.Staff).HasForeignKey<Staff>(x => x.UserId);
        });

        modelBuilder
            .Entity<CallOffAndSnags>()
            .HasMany(c => c.PlotIds)
            .WithOne(p => p.CallOffAndSnags)
            .HasForeignKey(p => p.CallOffAndSnagsId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder
            .Entity<CallOffAndSnags>()
            .HasIndex(c => c.TenantId)
            .HasDatabaseName("IX_CallOffAndSnags_TenantId");

        modelBuilder.Entity<Site_notes>(s =>
        {
            s.HasIndex(e => new { e.TenantId });
            s.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Site_Contact>(s =>
        {
            s.HasIndex(e => new { e.TenantId });
            s.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Site>(s =>
        {
            s.HasIndex(e => new { e.TenantId });
            s.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Serial>(s =>
        {
            s.HasIndex(e => new { e.TenantId });
            s.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Reminders>(r =>
        {
            r.HasIndex(e => new { e.TenantId });
            r.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Plot_service_deleted>(p =>
        {
            p.HasIndex(e => new { e.TenantId });
            p.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Plot_service>(p =>
        {
            p.HasIndex(e => new { e.TenantId });
            p.HasKey(x => x.Id);
            p.Property(x => x.last_update).IsRowVersion();
        });
        modelBuilder.Entity<Plot_colours>(p =>
        {
            p.HasIndex(e => new { e.TenantId });
            p.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Plot>(p =>
        {
            p.HasIndex(e => new { e.TenantId });
            p.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Maint_sub_service>(m =>
        {
            m.HasIndex(e => new { e.TenantId });
            m.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Maint_service>(m =>
        {
            m.HasIndex(e => new { e.TenantId });
            m.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Job>(j =>
        {
            j.HasIndex(e => new { e.TenantId });
            j.HasKey(x => x.Id);
        });
        modelBuilder.Entity<House_service>(h =>
        {
            h.HasIndex(e => new { e.TenantId });
            h.HasKey(x => x.Id);
        });
        modelBuilder.Entity<House>(h =>
        {
            h.HasIndex(e => new { e.TenantId });
            h.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Customer>(c =>
        {
            c.HasIndex(e => new { e.TenantId });
            c.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Colours>(c =>
        {
            c.HasIndex(e => new { e.TenantId });
            c.HasKey(x => x.Id);
        });
        modelBuilder.Entity<Audit>(a =>
        {
            //a.HasIndex(e => new { e.TenantId });
            a.Property(x => x.Id).HasColumnName("id");
            a.HasKey(x => x.Id);
        });
        modelBuilder.Entity<CallOff>(c =>
        {
            c.HasIndex(e => new { e.TenantId });
            c.Property(x => x.Id).HasColumnName("id");
            c.HasKey(x => x.Id);
        });
        modelBuilder.Entity<BinaryObject>(b =>
        {
            b.HasIndex(e => new { e.TenantId });
        });

        modelBuilder.Entity<SubscriptionPayment>(x =>
        {
            x.Property(u => u.ExtraProperties)
                .HasConversion(
                    d =>
                        JsonSerializer.Serialize(
                            d,
                            new JsonSerializerOptions() { WriteIndented = false }
                        ),
                    s =>
                        JsonSerializer.Deserialize<ExtraPropertyDictionary>(
                            s,
                            new JsonSerializerOptions() { WriteIndented = false }
                        )
                );
        });

        modelBuilder.Entity<SubscriptionPaymentProduct>(x =>
        {
            x.Property(u => u.ExtraProperties)
                .HasConversion(
                    d =>
                        JsonSerializer.Serialize(
                            d,
                            new JsonSerializerOptions() { WriteIndented = false }
                        ),
                    s =>
                        JsonSerializer.Deserialize<ExtraPropertyDictionary>(
                            s,
                            new JsonSerializerOptions() { WriteIndented = false }
                        )
                );
        });

        modelBuilder.Entity<ChatMessage>(b =>
        {
            b.HasIndex(e => new
            {
                e.TenantId,
                e.UserId,
                e.ReadState,
            });
            b.HasIndex(e => new
            {
                e.TenantId,
                e.TargetUserId,
                e.ReadState,
            });
            b.HasIndex(e => new
            {
                e.TargetTenantId,
                e.TargetUserId,
                e.ReadState,
            });
            b.HasIndex(e => new
            {
                e.TargetTenantId,
                e.UserId,
                e.ReadState,
            });
        });

        modelBuilder.Entity<Friendship>(b =>
        {
            b.HasIndex(e => new { e.TenantId, e.UserId });
            b.HasIndex(e => new { e.TenantId, e.FriendUserId });
            b.HasIndex(e => new { e.FriendTenantId, e.UserId });
            b.HasIndex(e => new { e.FriendTenantId, e.FriendUserId });
        });

        modelBuilder.Entity<Tenant>(b =>
        {
            b.HasIndex(e => new { e.SubscriptionEndDateUtc });
            b.HasIndex(e => new { e.CreationTime });
        });

        modelBuilder.Entity<SubscriptionPayment>(b =>
        {
            b.HasIndex(e => new { e.Status, e.CreationTime });
            b.HasIndex(e => new { PaymentId = e.ExternalPaymentId, e.Gateway });
        });

        modelBuilder.Entity<UserDelegation>(b =>
        {
            b.HasIndex(e => new { e.TenantId, e.SourceUserId });
            b.HasIndex(e => new { e.TenantId, e.TargetUserId });
        });

        modelBuilder.ConfigureOpenIddict();
    }
}
