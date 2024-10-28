using KDScheduler.Staff_holidays;
using KDScheduler.Staff_bankholidays;
using KDScheduler.Staffs;
using KDScheduler.Site_note;
using KDScheduler.Site_Contacts;
using KDScheduler.Sites;
using KDScheduler.Serials;
using KDScheduler.Reminder;
using KDScheduler.Plot_service_deleteds;
using KDScheduler.Plot_services;
using KDScheduler.Plot_colour;
using KDScheduler.Plots;
using KDScheduler.Maint_sub_services;
using KDScheduler.Maint_services;
using KDScheduler.Jobs;
using KDScheduler.House_services;
using KDScheduler.Houses;
using KDScheduler.Customers;
using KDScheduler.Colour;
using KDScheduler.Audits;
using KDScheduler.Calloffs;
using System.Collections.Generic;
using System.Text.Json;
using Abp.OpenIddict.Applications;
using Abp.OpenIddict.Authorizations;
using Abp.OpenIddict.EntityFrameworkCore;
using Abp.OpenIddict.Scopes;
using Abp.OpenIddict.Tokens;
using Abp.Zero.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using KDScheduler.Authorization.Delegation;
using KDScheduler.Authorization.Roles;
using KDScheduler.Authorization.Users;
using KDScheduler.Chat;
using KDScheduler.Editions;
using KDScheduler.ExtraProperties;
using KDScheduler.Friendships;
using KDScheduler.MultiTenancy;
using KDScheduler.MultiTenancy.Accounting;
using KDScheduler.MultiTenancy.Payments;
using KDScheduler.Storage;

namespace KDScheduler.EntityFrameworkCore
{
    public class KDSchedulerDbContext : AbpZeroDbContext<Tenant, Role, User, KDSchedulerDbContext>, IOpenIddictDbContext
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

        public virtual DbSet<Calloff> Calloff { get; set; }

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

        public KDSchedulerDbContext(DbContextOptions<KDSchedulerDbContext> options)
            : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Staff_holiday>(s =>
            {
                s.HasIndex(e => new { e.TenantId });
                s.HasNoKey();
            });
            modelBuilder.Entity<Staff_bankholiday>(s =>
                       {
                           s.HasIndex(e => new { e.TenantId });
                           s.HasNoKey();
                       });
            modelBuilder.Entity<Staff>(s =>
                       {
                           s.HasIndex(e => new { e.TenantId });
                           s.HasNoKey();
                       });
            modelBuilder.Entity<Site_notes>(s =>
                       {
                           s.HasIndex(e => new { e.TenantId });
                           s.HasNoKey();
                       });
            modelBuilder.Entity<Site_Contact>(s =>
                       {
                           s.HasIndex(e => new { e.TenantId });
                           s.HasNoKey();
                       });
            modelBuilder.Entity<Site>(s =>
                       {
                           s.HasIndex(e => new { e.TenantId });
                           s.HasNoKey();
                       });
            modelBuilder.Entity<Serial>(s =>
                       {
                           s.HasIndex(e => new { e.TenantId });
                           s.HasNoKey();
                       });
            modelBuilder.Entity<Reminders>(r =>
                       {
                           r.HasIndex(e => new { e.TenantId });
                           r.HasNoKey();
                       });
            modelBuilder.Entity<Plot_service_deleted>(p =>
                       {
                           p.HasIndex(e => new { e.TenantId });
                           p.HasNoKey();
                       });
            modelBuilder.Entity<Plot_service>(p =>
                       {
                           p.HasIndex(e => new { e.TenantId });
                           p.HasNoKey();
                       });
            modelBuilder.Entity<Plot_colours>(p =>
                       {
                           p.HasIndex(e => new { e.TenantId });
                           p.HasNoKey();
                       });
            modelBuilder.Entity<Plot>(p =>
                       {
                           p.HasIndex(e => new { e.TenantId });
                           p.HasNoKey();
                       });
            modelBuilder.Entity<Maint_sub_service>(m =>
                       {
                           m.HasIndex(e => new { e.TenantId });
                           m.HasNoKey();
                       });
            modelBuilder.Entity<Maint_service>(m =>
                       {
                           m.HasIndex(e => new { e.TenantId });
                           m.HasNoKey();
                       });
            modelBuilder.Entity<Job>(j =>
                       {
                           j.HasIndex(e => new { e.TenantId });
                           j.HasNoKey();
                       });
            modelBuilder.Entity<House_service>(h =>
                       {
                           h.HasIndex(e => new { e.TenantId });
                           h.HasNoKey();
                       });
            modelBuilder.Entity<House>(h =>
                       {
                           h.HasIndex(e => new { e.TenantId });
                           h.HasNoKey();
                       });
            modelBuilder.Entity<Customer>(c =>
                       {
                           c.HasIndex(e => new { e.TenantId });
                           c.HasNoKey();
                       });
            modelBuilder.Entity<Colours>(c =>
                       {
                           c.HasIndex(e => new { e.TenantId });
                           c.HasNoKey();
                       });
            modelBuilder.Entity<Audit>(a =>
                       {
                           a.HasIndex(e => new { e.TenantId });
                           a.HasNoKey();
                       });
            modelBuilder.Entity<Calloff>(c =>
                       {
                           c.HasIndex(e => new { e.TenantId });
                           c.HasNoKey();
                       });
            modelBuilder.Entity<BinaryObject>(b => { b.HasIndex(e => new { e.TenantId }); });

            modelBuilder.Entity<SubscriptionPayment>(x =>
            {
                x.Property(u => u.ExtraProperties)
                    .HasConversion(
                        d => JsonSerializer.Serialize(d, new JsonSerializerOptions()
                        {
                            WriteIndented = false
                        }),
                        s => JsonSerializer.Deserialize<ExtraPropertyDictionary>(s, new JsonSerializerOptions()
                        {
                            WriteIndented = false
                        })
                    );
            });

            modelBuilder.Entity<SubscriptionPaymentProduct>(x =>
            {
                x.Property(u => u.ExtraProperties)
                    .HasConversion(
                        d => JsonSerializer.Serialize(d, new JsonSerializerOptions()
                        {
                            WriteIndented = false
                        }),
                        s => JsonSerializer.Deserialize<ExtraPropertyDictionary>(s, new JsonSerializerOptions()
                        {
                            WriteIndented = false
                        })
                    );
            });

            modelBuilder.Entity<ChatMessage>(b =>
            {
                b.HasIndex(e => new { e.TenantId, e.UserId, e.ReadState });
                b.HasIndex(e => new { e.TenantId, e.TargetUserId, e.ReadState });
                b.HasIndex(e => new { e.TargetTenantId, e.TargetUserId, e.ReadState });
                b.HasIndex(e => new { e.TargetTenantId, e.UserId, e.ReadState });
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
}