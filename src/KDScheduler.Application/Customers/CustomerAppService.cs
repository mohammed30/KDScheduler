using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using KDScheduler.Authorization;
using KDScheduler.CallOffs;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.Customers.Dtos;
using KDScheduler.Customers.Exporting;
using KDScheduler.Dto;
using KDScheduler.Exporting;
using KDScheduler.Houses;
using KDScheduler.Houses.Dtos;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.Plot_services.Dtos;
using KDScheduler.Plots;
using KDScheduler.Plots.Dtos;
using KDScheduler.Site_Contacts.Dtos;
using KDScheduler.Site_note;
using KDScheduler.Sites;
using KDScheduler.Sites.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KDScheduler.CallOffs.Dtos;
using Abp.UI;
using KDScheduler.Audits;
using KDScheduler.House_services.Dtos;
using KDScheduler.Plot_services;
using PayPalCheckoutSdk.Orders;
using KDScheduler.Site_Contacts;
using KDScheduler.Maint_services;
using KDScheduler.Maint_services.Dtos;
using KDScheduler.Reminder;
using KDScheduler.Reminder.Dtos;
using static System.Runtime.InteropServices.JavaScript.JSType;
using static iText.StyledXmlParser.Jsoup.Select.Evaluator;
using KDScheduler.Plot_colour.Dtos;
using static KDScheduler.Customers.CustomerAppService;
using KDScheduler.Colour;
using KDScheduler.Plot_colour;
using Castle.MicroKernel;
using KDScheduler.Evidences;
using Microsoft.AspNetCore.Http;
using System.IO;

namespace KDScheduler.Customers;

[AbpAuthorize(AppPermissions.Pages_Customer)]
public class CustomerAppService : KDSchedulerAppServiceBase, ICustomerAppService
{
    private readonly IRepository<Customer> _customerRepository;
    private readonly IRepository<Site> _siteRepository;
    private readonly IRepository<CallOff> _calloffRepository;
    private readonly IRepository<Site_notes> _siteNoteRepository;
    private readonly IRepository<House> _houseRepository;
    private readonly IRepository<Audit> _auditRepository;
    private readonly IRepository<Reminders> _reminderRepository;
    private readonly IRepository<Maint_service> _maintServicesRepository;
    private readonly IRepository<House_services.House_service> _houseServiceRepository;
    private readonly IRepository<Colours> _coloursRepository;
    private readonly IRepository<Plot_colours> _plot_coloursRepository;
    private readonly IRepository<Evidence> _evidencesRepository;


    private readonly IRepository<Plot> _plotRepository;
    private readonly IRepository<Plot_services.Plot_service> _plotServiceRepository;
    private readonly IRepository<Site_Contacts.Site_Contact> _siteContactRepository;
    private readonly IRepository<Staffs.Staff> _staffRepository;

    private readonly ICustomerExcelExporter _customerExcelExporter;

    public CustomerAppService(
        IRepository<Customer> customerRepository,
        IRepository<Site> siteRepository,
        IRepository<CallOff> calloffRepository,
        IRepository<Site_notes> siteNoteRepository,
        IRepository<House> houseRepository,
        IRepository<Audit> auditRepository,
        IRepository<Maint_service> maintServicesRepository,
        IRepository<House_services.House_service> houseServiceRepository,
        IRepository<Colours> coloursRepository,
        IRepository<Plot_colours> plot_coloursRepository,
        IRepository<Reminders> reminderRepository,
        IRepository<Plot> plotRepository,
        IRepository<Plot_services.Plot_service> plotServiceRepository,
        IRepository<Site_Contacts.Site_Contact> siteContactRepository,
        IRepository<Staffs.Staff> staffRepository,
        IRepository<Evidence> evidenceRepository,

        ICustomerExcelExporter customerExcelExporter
    )
    {
        _customerRepository = customerRepository;
        _siteRepository = siteRepository;
        _calloffRepository = calloffRepository;
        _siteNoteRepository = siteNoteRepository;
        _houseRepository = houseRepository;
        _auditRepository = auditRepository;
        _maintServicesRepository = maintServicesRepository;
        _siteContactRepository = siteContactRepository;
        _plotRepository = plotRepository;
        _plotServiceRepository = plotServiceRepository;
        _houseServiceRepository = houseServiceRepository;
        _coloursRepository = coloursRepository;
        _plot_coloursRepository = plot_coloursRepository;
        _reminderRepository = reminderRepository;
        _staffRepository = staffRepository;
        _evidencesRepository = evidenceRepository;
        _customerExcelExporter = customerExcelExporter;
    }

    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> GetAll(
        GetAllCustomerInput input
    )
    {
        var filteredCustomer = _customerRepository
            .GetAll()
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    false
                    || e.company.Contains(input.Filter)
                    || e.address_1.Contains(input.Filter)
                    || e.address_2.Contains(input.Filter)
                    || e.address_3.Contains(input.Filter)
                    || e.address_4.Contains(input.Filter)
                    || e.address_5.Contains(input.Filter)
                    || e.telephone.Contains(input.Filter)
                    || e.mobile.Contains(input.Filter)
                    || e.contact.Contains(input.Filter)
                    || e.email.Contains(input.Filter)
                    || e.notes.Contains(input.Filter)
                    || e.fax.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.companyFilter),
                e => e.company.Contains(input.companyFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_1Filter),
                e => e.address_1.Contains(input.address_1Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_2Filter),
                e => e.address_2.Contains(input.address_2Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_3Filter),
                e => e.address_3.Contains(input.address_3Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_4Filter),
                e => e.address_4.Contains(input.address_4Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_5Filter),
                e => e.address_5.Contains(input.address_5Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.telephoneFilter),
                e => e.telephone.Contains(input.telephoneFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.mobileFilter),
                e => e.mobile.Contains(input.mobileFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.contactFilter),
                e => e.contact.Contains(input.contactFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.emailFilter),
                e => e.email.Contains(input.emailFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.notesFilter),
                e => e.notes.Contains(input.notesFilter)
            )
            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.faxFilter),
                e => e.fax.Contains(input.faxFilter)
            )
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            );

        var pagedAndFilteredCustomer = filteredCustomer
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var customer =
            from o in pagedAndFilteredCustomer
            select new
            {
                o.Id,
                o.company,
                o.address_1,
                o.address_2,
                o.address_3,
                o.address_4,
                o.address_5,
                o.telephone,
                o.mobile,
                o.contact,
                o.email,
                o.notes,
                o.status,
                o.fax,
                o.deleted,
            };

        var totalCount = await filteredCustomer.CountAsync();

        var dbList = await customer.ToListAsync();
        var results = new List<GetCustomerForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetCustomerForViewDto()
            {
                Customer = new CustomerDto
                {
                    //id = o.Id,
                    CustomerId = o.Id,
                    company = o.company,
                    address_1 = o.address_1,
                    address_2 = o.address_2,
                    address_3 = o.address_3,
                    address_4 = o.address_4,
                    address_5 = o.address_5,
                    telephone = o.telephone,
                    mobile = o.mobile,
                    contact = o.contact,
                    email = o.email,
                    notes = o.notes,
                    status = o.status,
                    fax = o.fax,
                    deleted = o.deleted,
                    Id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> GetAllCustomers(
        bool allFilter,
        bool activeCustomersFilter,
        bool inactiveCustomersFilter,
        bool completeSiteFilter
    )
    {
        // 1) Build base query for Customers (not deleted).
        //    Join with Sites to compute total & completed site counts.
        var query = from c in _customerRepository.GetAll().Where(c => !c.deleted)
                    join s in _siteRepository.GetAll().Where(s => !s.deleted)
                        on c.Id equals s.customerid into siteGroup
                    select new
                    {
                        Customer = c,
                        Total = siteGroup.Count(),
                        Completed = siteGroup.Count(x => x.complete == 100)
                    };

        // 2) Apply filter logic based on your booleans.
        if (!allFilter)
        {
            if (inactiveCustomersFilter)
            {
                // Inactive => total = 0
                query = query.Where(x => x.Total == 0);
            }
            else if (completeSiteFilter)
            {
                // Completed => total = completed AND total != 0
                query = query.Where(x => x.Total == x.Completed && x.Total != 0);
            }
            else if (activeCustomersFilter)
            {
                // Active => completed != total
                query = query.Where(x => x.Total != x.Completed);
            }
        }

        // 3) Order by company
        query = query.OrderBy(x => x.Customer.company);

        // 4) Get total count (for paging) then retrieve the list
        var totalCount = await query.CountAsync();
        var dbList = await query.ToListAsync();

        // 5) Map into DTOs
        var results = new List<GetCustomerForViewDto>();

        foreach (var item in dbList)
        {
            var c = item.Customer;

            // Derive a display status based on the site totals
            var derivedStatus = "Active";
            if (item.Total == 0)
            {
                derivedStatus = "Inactive";
            }
            else if (item.Completed == item.Total)
            {
                derivedStatus = "Completed";
            }

            var dto = new GetCustomerForViewDto
            {
                // Original fields, including "raw" customer status if you wish
                Customer = new CustomerDto
                {
                    CustomerId = c.Id,
                    company = c.company?.Trim(),
                    address_1 = c.address_1?.Trim(),
                    address_2 = c.address_2?.Trim(),
                    address_3 = c.address_3?.Trim(),
                    address_4 = c.address_4?.Trim(),
                    address_5 = c.address_5?.Trim(),
                    telephone = c.telephone?.Trim(),
                    mobile = c.mobile?.Trim(),
                    contact = c.contact?.Trim(),
                    email = c.email?.Trim(),
                    notes = c.notes?.Trim(),
                    status = c.status,   // raw DB status
                    fax = c.fax,
                    deleted = c.deleted,
                },

                // New property for “calculated” customer status
                CustomerStatus = derivedStatus,

                // Optionally, include site counts
                //TotalSites = item.Total,
                //CompletedSites = item.Completed
            };

            results.Add(dto);
        }

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }


    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> GetCustomerName(string customerId)
    {
        // 1. Validate the input
        if (string.IsNullOrWhiteSpace(customerId))
        {
            throw new UserFriendlyException("Customer ID is required.");
        }

        if (!int.TryParse(customerId, out int intCustomerId))
        {
            throw new UserFriendlyException($"Invalid Customer ID: '{customerId}' is not a valid number.");
        }

        try
        {
            // 2. Query the customer repository
            var filteredCustomer = _customerRepository
                .GetAll()
                .Where(x => x.Id == intCustomerId && !x.deleted);

            var totalCount = await filteredCustomer.CountAsync();

            var dbList = await filteredCustomer
                .Select(o => new
                {
                    o.Id,
                    o.company
                })
                .ToListAsync();

            // 3. Map results to DTOs
            var results = dbList.Select(o => new GetCustomerForViewDto
            {
                Customer = new CustomerDto
                {
                    company = o.company,
                    CustomerId = o.Id
                }
            }).ToList();

            // 4. Return paged result
            return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
        }
        catch (Exception ex)
        {
            Logger.Error("Error retrieving customer name", ex);
            throw new UserFriendlyException("An error occurred while fetching customer details. Please try again.");
        }
    }


    public virtual async Task<PagedResultDto<Sites.Dtos.GetSiteForViewDto>> GetSiteDetails(
        string siteId
    )
    {
        int inSiteId = Convert.ToInt32(siteId);
        var filteredSite = _siteRepository
            .GetAll()
            .Where(x => x.deleted == false && x.Id == inSiteId)
            .OrderBy(x => x.company);
        ;
        var pagedAndFilteredSite = filteredSite;
        var Site =
            from o in pagedAndFilteredSite
            select new
            {
                //o.Id,
                o.company,
                o.customerid,
                o.site_name,
                o.site_address_1,
                o.site_address_2,
                o.site_address_3,
                o.site_address_4,
                o.site_address_5,
                o.site_status,
                o.purchase_order,
                o.payment_terms,
                o.notes_site,
                o.notes_internal,
                o.calloff_notice,
                o.deleted,
                o.date_start,
                o.date_complete,
                o.status,
                o.complete,
                o.createdby,
                o.createddate,
                o.disable_no,
                o.validation1,
                o.validation2,
                o.validation3,
                o.validation4,
                o.notes_preplaster,
                o.notes_ext_frames,
                o.notes_int_frames,
                o.notes_Sanitary,
                o.notes_part_skiting,
                o.qslimit,
                o.Complete_Overide,
            };

        var totalCount = await filteredSite.CountAsync();
        var dbList = await Site.ToListAsync();
        var results = new List<Sites.Dtos.GetSiteForViewDto>();

        foreach (var o in dbList)
        {
            var res = new Sites.Dtos.GetSiteForViewDto()
            {
                Site = new SiteDto
                {
                    //siteId= o.Id,
                    company = o.company,
                    customerid = o.customerid,
                    site_name = o.site_name,
                    site_address_1 = o.site_address_1,
                    site_address_2 = o.site_address_2,
                    site_address_3 = o.site_address_3,
                    site_address_4 = o.site_address_4,
                    site_address_5 = o.site_address_5,
                    site_status = o.site_status,
                    purchase_order = o.purchase_order,
                    payment_terms = o.payment_terms,
                    notes_site = o.notes_site,
                    notes_internal = o.notes_internal,
                    calloff_notice = o.calloff_notice,
                    deleted = o.deleted,
                    date_start = o.date_start,
                    formateddate_start = o.date_start == DateTime.Parse("1900-01-01T00:00:00") ? "" : o.date_start.ToString("dd/MM/yyyy"),
                    date_complete = o.date_complete,
                    formateddate_complete = o.date_complete == DateTime.Parse("1900-01-01T00:00:00") ? "" : o.date_complete.ToString("dd/MM/yyyy"),
                    status = o.status,
                    complete = o.complete,
                    createdby = o.createdby,
                    createddate = o.createddate,
                    formatedcreateddat = o.createddate == DateTime.Parse("1900-01-01T00:00:00") ? ""  : o.createddate.ToString("dd/MM/yyyy"),
                    disable_no = o.disable_no,
                    validation1 = o.validation1,
                    validation2 = o.validation2,
                    validation3 = o.validation3,
                    validation4 = o.validation4,
                    notes_preplaster = o.notes_preplaster,
                    notes_ext_frames = o.notes_ext_frames,
                    notes_int_frames = o.notes_int_frames,
                    notes_Sanitary = o.notes_Sanitary,
                    notes_part_skiting = o.notes_part_skiting,
                    qslimit = o.qslimit,
                    Complete_Overide = o.Complete_Overide,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<Sites.Dtos.GetSiteForViewDto>(totalCount, results);
    }
    [HttpPost]
    public async Task AddSiteContact(Site_ContactDto input)
    {
        try
        {
            var contact = new Site_Contact
            {
                //Id = input.id = 500,
                siteID = input.siteID,
                FullName = input.FullName,
                position = input.position,
                telephone = input.telephone,
                fax = input.fax,
                email = input.email,
                notes = input.notes
            };

            await _siteContactRepository.InsertAsync(contact);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating site ontact", ex);
            throw new UserFriendlyException("An error occurred while updating the site Contact. Please try again.");
        }
    }
    [HttpPost]
    public async Task UpdateSiteContact(Site_ContactDto input)
    {
        try
        {
            if (input.Id <= 0)
            {
                throw new UserFriendlyException("Invalid Site Contact ID.");
            }
            var siteContact = await _siteContactRepository.GetAll().Where(s => s.Id == input.Id).FirstOrDefaultAsync();
            if (siteContact == null)
            {
                throw new UserFriendlyException("site Contact not found.");
            }
            siteContact.siteID = input.siteID;
            siteContact.FullName = input.FullName;
            siteContact.position = input.position;
            siteContact.fax = input.fax;
            siteContact.notes = input.notes;
            siteContact.telephone = input.telephone;
            siteContact.deleted = input.deleted;
            siteContact.email = input.email;
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating site ontact", ex);
            throw new UserFriendlyException("An error occurred while updating the site Contact. Please try again.");
        }
    }
    [HttpPost]
    public async Task DeleteSiteContact(string contactId)
    {
        try
        {
            int inContactId = Convert.ToInt32(contactId);
            var contact = await _siteContactRepository.FirstOrDefaultAsync(x => x.Id == inContactId);

        //if (contact == null)
        //    return NotFound("Contact not found.");

        // Perform soft delete
        contact.deleted = true; // Assuming "IsDeleted" exists
        await _siteContactRepository.UpdateAsync(contact);
        await CurrentUnitOfWork.SaveChangesAsync();

    }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating site ontact", ex);
            throw new UserFriendlyException("An error occurred while updating the site Contact. Please try again.");
        }
    }
    public virtual async Task<PagedResultDto<GetSiteContactForViewDto>> GetSiteContact(
        string siteId
    )
    {
        int inSiteId = Convert.ToInt32(siteId);
        var filteredSiteContact = _siteContactRepository
            .GetAll()
            .Where(x => x.siteID == inSiteId && x.deleted == false);
        var pagedAndFilteredSiteContact = filteredSiteContact;
        var siteContact =
            from o in pagedAndFilteredSiteContact
            select new
            {
                o.Id,
                o.siteID,
                o.FullName,
                o.position,
                o.telephone,
                o.email,
                o.notes,
                o.fax,
                o.deleted,
            };

        var totalCount = await filteredSiteContact.CountAsync();

        var dbList = await siteContact.ToListAsync();
        var results = new List<GetSiteContactForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetSiteContactForViewDto()
            {
                Site_Contact = new Site_ContactDto
                {
                    id = o.Id,
                    siteID = o.siteID,
                    FullName = o.FullName,
                    position = o.position,
                    telephone = o.telephone,
                    email = o.email,
                    notes = o.notes,
                    fax = o.fax,
                    deleted = o.deleted,
                    //id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetSiteContactForViewDto>(totalCount, results);
    }
    //public virtual async Task GetSiteNotesById(string siteId)
    //{
    //    if (!int.TryParse(siteId, out int intsiteId))
    //    {
    //        throw new ArgumentException("Invalid Customer ID");
    //    }

    //    var siteDetails = _siteRepository.GetAll().Where()
    //                             join customer in _sit.GetAll().AsNoTracking()
    //                                 on site.customerid equals customer.Id
    //                             where site.intsiteId == intsiteId
    //                             select new
    //                             {
    //                                 site,
    //                                 CustomerCompany = customer.company,  // Get the company name from the customer
    //                                 CalloffData = _plotServiceRepository.GetAll()
    //                                     .Where(ps => ps.siteid == site.Id && !ps.deleted && ps.plotid > 0)
    //                                     .GroupBy(ps => ps.siteid)
    //                                     .Select(g => new
    //                                     {
    //                                         CalloffTotal = g.Count(),
    //                                         CalloffScheduled = g.Count(x => x.status > 5)
    //                                     })
    //                                     .FirstOrDefault()
    //                             })
    //                          .OrderBy(x => x.site.site_name)
    //                          .ToListAsync();

    //    var result = siteDetails.Select(x => new GetSiteForViewDto
    //    {
    //        Site = new SiteDto
    //        {
    //            Id = x.site.Id,
    //            site_name = x.site.site_name?.Trim(),
    //            site_address_1 = x.site.site_address_1?.Trim(),
    //            site_address_2 = x.site.site_address_2?.Trim(),
    //            site_address_3 = x.site.site_address_3?.Trim(),
    //            site_address_4 = x.site.site_address_4?.Trim(),
    //            site_address_5 = x.site.site_address_5?.Trim(),
    //            createddate = x.site.createddate,
    //            createdddateformated = x.site.createddate.ToString("dd/MM/yyyy"),
    //            company = x.CustomerCompany?.Trim(),
    //            customerid = x.site.customerid,
    //            site_status = x.site.status,
    //            complete = x.site.complete,
    //            deleted = x.site.deleted,
    //            Complete_Overide = x.site.Complete_Overide,
    //            CalloffTotal = x.CalloffData?.CalloffTotal ?? 0,
    //            CalloffScheduled = x.CalloffData?.CalloffScheduled ?? 0,
    //            Scheduled = (x.CalloffData != null && x.CalloffData.CalloffTotal > 0)
    //                ? Math.Round(((double)x.CalloffData.CalloffScheduled / x.CalloffData.CalloffTotal) * 100, 2)
    //                : 0
    //        }
    //    }).ToList();

    //    return result;
    //}
    public async Task<List<VSiteNotes>> GetSiteAdminNotes(string siteId)
    {
        int parsedSiteId = int.Parse(siteId); 
         var query = await (from note in _siteNoteRepository.GetAll()
                           join staff in _staffRepository.GetAll()
                           on note.staffid equals staff.Id into staffGroup
                           from staff in staffGroup.DefaultIfEmpty()
                           where note.siteid == parsedSiteId
                           orderby note.important descending, note.Id descending
                           select new VSiteNotes
                           {
                               Id = note.Id,
                               SiteId = note.siteid,
                               Notes = note.notes,
                               StaffId = note.staffid,
                               Staff = staff.fullname, 
                               Date = note.date,
                               Deleted = note.deleted,
                               CallRef = note.callref,
                               Important = note.important
                           }).ToListAsync();
        return query;
    }

    [HttpPost]
        public virtual async Task ToggleDisableNo([FromBody] ToggleDisableInput input)

    {
        // Validate and parse SiteId
        if (string.IsNullOrWhiteSpace(input.SiteId))
        {
            throw new ArgumentException("SiteId cannot be null or empty.", nameof(input.SiteId));
        }

        if (!int.TryParse(input.SiteId, out int inSiteId))
        {
            throw new ArgumentException("SiteId must be a valid integer.", nameof(input.SiteId));
        }

        // Find the site record
        var siteToUpdate = await _siteRepository
            .GetAll()
            .FirstOrDefaultAsync(x => x.Id == inSiteId && !x.deleted);

        // Check if the site exists
        if (siteToUpdate == null)
        {
            throw new UserFriendlyException($"No site found with SiteId: {inSiteId}");
        }

        // Toggle the disable_no field
        siteToUpdate.disable_no = !siteToUpdate.disable_no;

        // Save changes to the database
        await _siteRepository.UpdateAsync(siteToUpdate);
        await CurrentUnitOfWork.SaveChangesAsync();
    }

    public class ToggleDisableInput
    {
        public string SiteId { get; set; }
    }
    public virtual async Task<PagedResultDto<GetCalloffForEditOutput>> GetAuditLogForSite(string siteId)
    {
        // Validate and convert the siteId to integer
        if (!int.TryParse(siteId, out int inSiteId))
        {
            throw new ArgumentException("SiteId must be a valid integer.", nameof(siteId));
        }

        // Query the data using the specified relationships and conditions
        var filteredAuditLog = from siteNotes in _siteNoteRepository.GetAll()
                               join staff in _staffRepository.GetAll() on siteNotes.staffid equals staff.Id into staffJoin
                               from staffData in staffJoin.DefaultIfEmpty()
                               where siteNotes.siteid == inSiteId && !siteNotes.deleted
                               select new
                               {
                                   staff = staffData.fullname,
                                   siteNotes.Id,
                                   siteNotes.siteid,
                                   siteNotes.notes,
                                   siteNotes.staffid,
                                   siteNotes.date,
                                   siteNotes.deleted,
                                   siteNotes.callref,
                                   siteNotes.important
                               };

        // Count total results
        var totalCount = await filteredAuditLog.CountAsync();

        // Fetch and map data into a list
        var dbList = await filteredAuditLog.ToListAsync();
        var results = new List<GetCalloffForEditOutput>();

        foreach (var o in dbList)
        {
            var res = new GetCalloffForEditOutput()
            {
                Calloff = new CreateOrEditCalloffDto
                {
                    staff = o.staff,
                    staffid = o.staffid,
                    notes = o.notes,
                    siteid = o.siteid,
                    callref = o.callref,
                    date_created = o.date,
                    //deleted = o.deleted,
                    //important = o.important,
                    // Additional fields can be populated here as required
                }
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCalloffForEditOutput>(totalCount, results);
    }

    public virtual async Task<PagedResultDto<GetCalloffForEditOutput>> GetCallOffEdit(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);
        var filteredCallOffEdit = _calloffRepository
            .GetAll()
            .Where(x => x.siteid == inSiteId && x.typeid != 0)
            .OrderByDescending(x => x.callref);
        var pagedAndFilteredCallOffEdit = filteredCallOffEdit;
        var CallOffEdit =
            from o in pagedAndFilteredCallOffEdit
            select new
            {
                //o.Id,

                o.plot_description,
                o.staff,
                o.staffid,
                o.datescheduled,
                o.datecomplete,
                o.status,
                o.siteid,
                o.service_description,
                o.datescheduledend,
                o.duration,
                o.sitetext,
                o.callref,
                o.deleted,
                o.notes,
                o.typeid,
                o.date_created,
                o.created_by,
            };

        var totalCount = await filteredCallOffEdit.CountAsync();

        var dbList = await CallOffEdit.ToListAsync();
        var results = new List<GetCalloffForEditOutput>();

        foreach (var o in dbList)
        {
            var res = new GetCalloffForEditOutput()
            {
                Calloff = new CreateOrEditCalloffDto
                {
                    //id = o.Id,
                    plot_description = o.plot_description,
                    staff = o.staff,
                    staffid = o.staffid,
                    datescheduled = o.datescheduled,
                    datecomplete = o.datecomplete,
                    status = o.status,
                    siteid = o.siteid,
                    service_description = o.service_description,
                    datescheduledend = o.datescheduledend,
                    duration = o.duration,
                    sitetext = o.sitetext,
                    callref = o.callref,
                    deleted = o.deleted,
                    notes = o.notes,
                    typeid = o.typeid,
                    date_created = o.date_created,
                    created_by = o.created_by,
                    //id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCalloffForEditOutput>(totalCount, results);
    }
    public virtual async Task<List<GetCalloffForEditOutput>> GetCallOffBySiteId(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);

        var filteredCallOffEdit = _calloffRepository
            .GetAll()
            .Where(x => x.siteid == inSiteId && x.deleted == 0)
            .OrderByDescending(x => x.callref);

        var callOffEditQuery =
            from o in filteredCallOffEdit
            select new
            {
                o.plot_description,
                o.staff,
                o.staffid,
                o.datescheduled,
                o.datecomplete,
                o.status,
                o.siteid,
                o.service_description,
                o.datescheduledend,
                o.duration,
                o.sitetext,
                o.callref,
                o.deleted,
                o.notes,
                o.typeid,
                o.date_created,
                o.created_by,
            };

        var dbList = await callOffEditQuery.ToListAsync();
        var results = new List<GetCalloffForEditOutput>();

        foreach (var o in dbList)
        {
            var res = new GetCalloffForEditOutput
            {
                Calloff = new CreateOrEditCalloffDto
                {
                    plot_description = o.plot_description,
                    staff = o.staff,
                    staffid = o.staffid,
                    datescheduled = o.datescheduled,
                    datecomplete = o.datecomplete,
                    status = o.status,
                    siteid = o.siteid,
                    service_description = o.service_description,
                    datescheduledend = o.datescheduledend,
                    duration = o.duration,
                    sitetext = o.sitetext,
                    callref = o.callref,
                    deleted = o.deleted,
                    notes = o.notes,
                    typeid = o.typeid,
                    date_created = o.date_created,
                    created_by = o.created_by,
                }
            };

            results.Add(res);
        }

        return results;
    }
    public virtual async Task<List<GetPlotServiceForViewDto>> GetServicesBySiteId(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);

        var filteredCallOffEdit = _plotServiceRepository
            .GetAll()
            .Where(x => x.siteid == inSiteId  && x.deleted == false)
            .OrderByDescending(x => x.callref);

        var callOffEditQuery =
            from o in filteredCallOffEdit
            select new
            {
                o.serviceID,
                o.plotid,
                o.unit_cost,
                o.qty,
                o.price,
                o.status,
                o.siteid,
                o.callref,
                o.scheduled,
                o.assigned,
                o.completed,
                o.houseID,
                o.deleted,
                o.service_name,
                o.Id

            };

        var dbList = await callOffEditQuery.ToListAsync();
        var results = new List<GetPlotServiceForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetPlotServiceForViewDto
            {
                PlotService = new Plot_serviceDto
                {
                    serviceID = o.serviceID,
                    plotid = o.plotid,
                    unit_cost = o.unit_cost,
                    qty = o.qty,
                    price = o.price,
                    status = o.status,
                    siteid = o.siteid,
                    callref = o.callref,
                    scheduled = o.scheduled,
                    assigned = o.assigned,
                    completed = o.completed,
                    houseID = o.houseID,
                    deleted = o.deleted,
                    service_name=o.service_name,
                    Id=o.Id

                }
            };

            results.Add(res);
        }

        return results;
    }

    public virtual async Task<List<GetPlotServiceForViewDto>> GetPartServiceBySiteId(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);

        var filteredCallOffEdit = _plotServiceRepository
            .GetAll()
            .Where(x => x.siteid == inSiteId && x.status == 9 && x.deleted == false)
            .OrderByDescending(x => x.callref);

        var callOffEditQuery =
            from o in filteredCallOffEdit
            select new
            {
                o.Id,
                o.serviceID,
                o.plotid,
                o.unit_cost,
                o.service_name,
                o.qty,
                o.price,
                o.status,
                o.siteid,
                o.callref,
                o.scheduled,
                o.assigned,
                o.completed,
                o.houseID,
                o.deleted,
  
            };

        var dbList = await callOffEditQuery.ToListAsync();
        var results = new List<GetPlotServiceForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetPlotServiceForViewDto
            {
                PlotService = new Plot_serviceDto
                {
                    serviceID = o.serviceID,
                    plotid = o.plotid,
                    unit_cost = o.unit_cost,
                    qty = o.qty,
                    price = o.price,
                    status = o.status,
                    siteid = o.siteid,
                    callref = o.callref,
                    scheduled = o.scheduled,
                    assigned = o.assigned,
                    completed = o.completed,
                    houseID = o.houseID,
                    deleted = o.deleted,
                    service_name=o.service_name,
                    id=o.Id

                
                }
            };

            results.Add(res);
        }

        return results;
    }

    public virtual async Task<List<GetCalloffForEditOutput>> GetPartCallOffBySiteId(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);

        var filteredCallOffEdit = _calloffRepository
            .GetAll()
            .Where(x => x.siteid == inSiteId  && x.status == 9 && x.deleted==0)
            .OrderByDescending(x => x.callref);

        var callOffEditQuery =
            from o in filteredCallOffEdit
            select new
            {
                o.plot_description,
                o.staff,
                o.staffid,
                o.datescheduled,
                o.datecomplete,
                o.status,
                o.siteid,
                o.service_description,
                o.datescheduledend,
                o.duration,
                o.sitetext,
                o.callref,
                o.deleted,
                o.notes,
                o.typeid,
                o.date_created,
                o.created_by,
            };

        var dbList = await callOffEditQuery.ToListAsync();
        var results = new List<GetCalloffForEditOutput>();

        foreach (var o in dbList)
        {
            var res = new GetCalloffForEditOutput
            {
                Calloff = new CreateOrEditCalloffDto
                {
                    plot_description = o.plot_description,
                    staff = o.staff,
                    staffid = o.staffid,
                    datescheduled = o.datescheduled,
                    datecomplete = o.datecomplete,
                    status = o.status,
                    siteid = o.siteid,
                    service_description = o.service_description,
                    datescheduledend = o.datescheduledend,
                    duration = o.duration,
                    sitetext = o.sitetext,
                    callref = o.callref,
                    deleted = o.deleted,
                    notes = o.notes,
                    typeid = o.typeid,
                    date_created = o.date_created,
                    created_by = o.created_by,
                }
            };

            results.Add(res);
        }

        return results;
    }

    public virtual bool getDisabledOnOffStatus(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);
        var DisabledOnOffStatus = _siteRepository
            .GetAll()
            .Where(x => x.Id == inSiteId && x.deleted == false).FirstOrDefault();
        return DisabledOnOffStatus.disable_no;
    }
    public virtual async Task<PagedResultDto<GetCalloffForEditOutput>> GetCallOffDelete(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);
        var filteredCallOffEdit = _calloffRepository
         .GetAll()
         .Where(x => x.siteid == inSiteId && x.deleted == 1)
         .OrderByDescending(x => x.callref) // Order by callref descending
         .ThenByDescending(x => x.Id)      // Then order by id descending
         .Take(150);                       // Take the top 150 records
        var pagedAndFilteredCallOffEdit = filteredCallOffEdit;
        var CallOffEdit =
            from o in pagedAndFilteredCallOffEdit
            select new
            {
                //o.Id,

                o.plot_description,
                o.staff,
                o.staffid,
                o.datescheduled,
                o.datecomplete,
                o.status,
                o.siteid,
                o.service_description,
                o.datescheduledend,
                o.duration,
                o.sitetext,
                o.callref,
                o.deleted,
                o.notes,
                o.typeid,
                o.date_created,
                o.created_by,
            };

        var totalCount = await filteredCallOffEdit.CountAsync();

        var dbList = await CallOffEdit.ToListAsync();
        var results = new List<GetCalloffForEditOutput>();

        foreach (var o in dbList)
        {
            var res = new GetCalloffForEditOutput()
            {
                Calloff = new CreateOrEditCalloffDto
                {
                    //id = o.Id,
                    plot_description = o.plot_description,
                    staff = o.staff,
                    staffid = o.staffid,
                    datescheduled = o.datescheduled,
                    datecomplete = o.datecomplete,
                    status = o.status,
                    siteid = o.siteid,
                    service_description = o.service_description,
                    datescheduledend = o.datescheduledend,
                    duration = o.duration,
                    sitetext = o.sitetext,
                    callref = o.callref,
                    deleted = o.deleted,
                    notes = o.notes,
                    typeid = o.typeid,
                    date_created = o.date_created,
                    created_by = o.created_by,
                    //id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCalloffForEditOutput>(totalCount, results);
    }
    public virtual async Task<PagedResultDto<GetHouseForViewDto>> GetHouseDetails(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);
        var filteredHouse = _houseRepository
            .GetAll()
            .Where(x => x.siteid == inSiteId && x.deleted == false);
        var pagedAndFilteredHouse = filteredHouse;
        
        var House =
            from o in pagedAndFilteredHouse
            select new
            {
                o.Id,
                o.house_name,
                o.customerid,
                o.siteid,
                o.deleted,
            };

        var totalCount = await filteredHouse.CountAsync();

        var dbList = await House.ToListAsync();
        var results = new List<GetHouseForViewDto>();
        try
        {
            foreach (var o in dbList)
            {
                var res = new GetHouseForViewDto()
                {
                    House = new HouseDto
                    {
                        id = o.Id,
                        house_name = o.house_name,
                        customerid = o.customerid,
                        siteid = o.siteid,
                        deleted = o.deleted,
                    },
                };

                results.Add(res);
            }
        }
        catch (Exception e)
        {
            var s = e.Message;
            throw;
        }
       
        return new PagedResultDto<GetHouseForViewDto>(totalCount, results);
    }
    public virtual async Task<PagedResultDto<GetMaint_serviceForViewDto>> GetMaintServiceDetails()
    {
        try
        {
            var filteredMaintService = _maintServicesRepository
                .GetAll()
                .Where(x => !x.deleted); 

            var totalCount = await filteredMaintService.CountAsync();

            var dbList = await filteredMaintService
                .Select(o => new GetMaint_serviceForViewDto
                {
                    Maint_service = new Maint_serviceDto
                    {
                        Id = o.Id,
                        service_name = o.service_name,
                        exclude_no = o.exclude_no,
                        priority = o.priority, 
                        unit_cost = o.unit_cost,
                        unit_sell = o.unit_sell,
                        deleted = o.deleted,
                        include = o.include
                    }
                })
                .ToListAsync(); 

            return new PagedResultDto<GetMaint_serviceForViewDto>(totalCount, dbList);
        }
        catch (Exception e)
        {
            throw new Exception($"Error retrieving maintenance services: {e.Message}", e);
        }
    }
    [HttpPost]
    public async Task UpdateHouse(HouseDto input)
    {
        try
        {
            if (input.Id <= 0)
            {
                throw new UserFriendlyException("Invalid House ID.");
            }

            if (string.IsNullOrEmpty(input.house_name))
            {
                throw new UserFriendlyException("House name is required.");
            }


            var house = await _houseRepository.GetAll().Where(s => s.Id == input.Id).FirstOrDefaultAsync();

            if (house == null)
            {
                throw new UserFriendlyException("House not found.");
            }

            house.customerid = input.customerid;
            house.siteid = input.siteid;
            house.deleted = input.deleted;
            
            await CurrentUnitOfWork.SaveChangesAsync();

        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating House", ex);
            throw new UserFriendlyException("An error occurred while updating the House. Please try again.");
        }
    }

    public virtual async Task<PagedResultDto<GetCalloffForViewDto>> GetCalloffDetails(string calloffid)
    {
        if (!int.TryParse(calloffid, out int inCalloffid))
        {
            throw new ArgumentException("Invalid calloff ID", nameof(calloffid));
        }

        // Query the repository
        var filteredCalloff = await _calloffRepository
            .GetAll()
            .Where(x => x.callref == inCalloffid && x.deleted == 0)
            .ToListAsync();

        if (filteredCalloff == null || !filteredCalloff.Any())
        {
            return new PagedResultDto<GetCalloffForViewDto>(0, new List<GetCalloffForViewDto>());
        }

        // Map the filtered data to the DTO
        var results = filteredCalloff.Select(o => new GetCalloffForViewDto
        {
            Calloff = new CalloffDto
            {
                Id=o.Id,
                siteid = o.siteid,
                deleted = o.deleted,
                plot_description = o.plot_description,
                staff = o.staff,
                staffid = o.staffid,
                datescheduled = o.datescheduled,
                datecomplete = o.datecomplete,
                status = o.status,
                service_description = o.service_description,
                slot = o.slot,
                datescheduledend = o.datescheduledend,
                formatteddatescheduled = o.datescheduled.Date.ToString("dd/MM/yyyy"),
                duration = o.duration,
                start_time = o.start_time,
                sitetext = o.sitetext,
                callref = o.callref,
                notes = o.notes,
                typeid = o.typeid,
                index_staff_qty = o.index_staff_qty,
                index_staff_number = o.index_staff_number,
                index_days_qty = o.index_days_qty,
                index_days_number = o.index_days_number,
                notesprice = o.notesprice,
                totalprice = o.totalprice,
                next_available = o.next_available,
                hide_site_notes = o.hide_site_notes,
                hide_spec_notes = o.hide_spec_notes,
                reminder = o.reminder,
                Reminder_Notes = o.Reminder_Notes,
                Reminder_Repeat = o.Reminder_Repeat,
                date_created = o.date_created,
                requested_by = o.requested_by,
                created_by = o.created_by,
                note_count = o.note_count,
                colours = o.colours,
                job_notes = o.job_notes,
                AM = o.AM,
                ftc_staffid = o.ftc_staffid,
                ftc_duration = o.ftc_duration,
                ftc_start_time = o.ftc_start_time,
                ftc_datescheduled = o.ftc_datescheduled,
                ftc_status = o.ftc_status,
           
                
            }
        }).ToList();


        return new PagedResultDto<GetCalloffForViewDto>(results.Count, results);
    }

    public virtual async Task<PagedResultDto<GetPlotForViewDto>> GetPloteDetails(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);
        var filteredPlot = _plotRepository
            .GetAll()
            .Where(x => x.siteid == inSiteId && x.deleted == false)
            .OrderBy(o => o.plot_ref.Length)
            .ThenBy(o => o.plot_ref);
        var pagedAndFilteredPlot = filteredPlot;
        var Plot =
            from o in pagedAndFilteredPlot
            select new
            {
                //o.Id,
                o.Id,
                o.siteid,
                o.plot_ref,
                o.houseid,
                o.plot_status,
                o.customerid,
                o.deleted,
                o.house_name,
                o.tmp,
            };

        var totalCount = await filteredPlot.CountAsync();

        var dbList = await Plot.ToListAsync();
        var results = new List<GetPlotForViewDto>();
        foreach (var o in dbList)
        {
            var res = new GetPlotForViewDto()
            {
                Plot = new PlotDto
                {
                    id = o.Id,
                    siteid = o.siteid,
                    plot_ref = o.plot_ref,
                    houseid = o.houseid,
                    plot_status = o.plot_status,
                    customerid = o.customerid,
                    deleted = o.deleted,
                    house_name = o.house_name,
                    tmp = o.tmp,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetPlotForViewDto>(totalCount, results);
    }


    //public virtual async Task<PagedResultDto<GetPlotServiceForViewDto>> GetOpenedJobs(string siteId)
    //{
    //    int inSiteId = Convert.ToInt32(siteId);
    //    var filteredPlot = _plotServiceRepository
    //      .GetAll()
    //      .Where(x => x.assignedid == 18
    //               && x.status != 10
    //               && x.scheduled.Year == 2021
    //               && x.scheduled.Month == 5)
    //      .OrderBy(o => o.plotid);

    //    var pagedAndFilteredPlot = filteredPlot;
    //    var Plot =
    //        from o in pagedAndFilteredPlot
    //        select new
    //        {
    //            //o.Id,
    //            o.Id,
    //            o.siteid,
    //            o.callref,
    //            o.plotid,
    //            o.status,
    //            o.deleted,

    //        };

    //    var totalCount = await filteredPlot.CountAsync();

    //    var dbList = await Plot.ToListAsync();
    //    var results = new List<GetPlotServiceForViewDto>();
    //    foreach (var o in dbList)
    //    {
    //        var res = new GetPlotServiceForViewDto()
    //        {
    //            PlotService = new Plot_serviceDto
    //            {
    //                id = o.Id,
    //                siteid = o.siteid,
    //                plotid = o.plotid,

    //                status = o.status,
    //                deleted = o.deleted,


    //            },
    //        };

    //        results.Add(res);
    //    }

    //    return new PagedResultDto<GetPlotServiceForViewDto>(totalCount, results);
    //}
    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<PlotWithServiceCountDto>> GetPlotsTablet(string siteId)
    {
        int intSiteId = Convert.ToInt32(siteId);

        var filteredPlots = _plotRepository
            .GetAll()
            .Where(p => p.siteid == intSiteId && p.deleted == false);

        var plotServiceCounts = _plotServiceRepository
            .GetAll()
            .GroupBy(ps => ps.plotid)
            .Select(g => new
            {
                PlotId = g.Key,
                ServiceCount = g.Count()
            });

        var query = from plot in filteredPlots
                    join site in _siteRepository.GetAll() on plot.siteid equals site.Id into siteJoined
                    from site in siteJoined.DefaultIfEmpty()
                    join serviceCount in plotServiceCounts on plot.Id equals serviceCount.PlotId into serviceCountJoined
                    from serviceCount in serviceCountJoined.DefaultIfEmpty()
                    orderby plot.plot_ref
                    select new PlotWithServiceCountDto
                    {
                        Id = plot.Id,
                        SiteId = plot.siteid,
                        PlotRef = plot.plot_ref,
                        HouseId = plot.houseid,
                        PlotStatus = plot.plot_status,
                        CustomerId = plot.customerid,
                        Deleted = plot.deleted,
                        HouseName = plot.house_name,
                        TenantId = plot.TenantId,
                        SiteName = site != null ? site.site_name : null,
                        Company = site != null ? site.company : null,
                        ServiceCount = serviceCount != null ? serviceCount.ServiceCount : 0
                    };

        var totalCount = await filteredPlots.CountAsync();
        var resultList = await query.ToListAsync();

        return new PagedResultDto<PlotWithServiceCountDto>(totalCount, resultList);
    }
    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<PlotDetailsDto>> GetPlotDetails(string plotId)
    {
        try
        {
            int intplotId = Convert.ToInt32(plotId);

            // 1. Load the base plot with site info
            var plotData = await (from plot in _plotServiceRepository.GetAll()
                                  where plot.Id == intplotId && plot.deleted == false
                                  join site in _siteRepository.GetAll() on plot.siteid equals site.Id into siteJoin
                                  from site in siteJoin.DefaultIfEmpty()
                                  select new
                                  {
                                      plot,
                                      site
                                  }).FirstOrDefaultAsync();

            if (plotData == null)
            {
                return new PagedResultDto<PlotDetailsDto>(0, new List<PlotDetailsDto>());
            }

            // 2. Load plot_colours and join colours table (in memory)
            var plotColours = await (from pc in _plot_coloursRepository.GetAll()
                                     where pc.plotid == intplotId
                                     join color in _coloursRepository.GetAll() on pc.Colour_ID equals color.Id into colorJoin
                                     from color in colorJoin.DefaultIfEmpty()
                                     select new PlotColourDto
                                     {
                                         ID = pc.Id,
                                         Service_name = pc.Service_name,
                                         Sub_Service_Name = pc.Sub_Service_Name,
                                         Colour_ID = pc.Colour_ID,
                                         plotid = pc.plotid,
                                         TenantId = pc.TenantId,
                                         ColourName = color != null ? color.colour : null,
                                         RGB = color != null ? color.rgb.ToString() : null
                                     }).ToListAsync();

            // 3. Load plot_service data
            var plotServices = await _plotServiceRepository.GetAll()
                .Where(s => s.plotid == intplotId)
                .Select(s => new PlotServiceDto
                {
                    id = s.Id,
                    serviceID = s.serviceID,
                    price = s.price,
                    houseID = s.houseID,
                    service_name = s.service_name,
                    priority = s.priority,
                    plotid = s.plotid,
                    jobid = s.jobid,
                    status = s.status,
                    siteid = s.siteid,
                    deleted = s.deleted,
                    assignedid = s.assignedid,
                    scheduled = s.scheduled,
                    completed = s.completed,
                    sell = s.sell,
                    time = s.time,
                    calloffid_remove = s.calloffid_remove,
                    assigned = s.assigned,
                    callref = s.callref,
                    inisitals = s.inisitals,
                    permetre = s.permetre,
                    qty = s.qty,
                    unit_cost = s.unit_cost,
                    qty_complete = s.qty_complete,
                    duplicated = s.duplicated,
                    last_update = s.last_update,
                    TenantId = s.TenantId
                }).ToListAsync();

            // 4. Compose the final result
            var result = new PlotDetailsDto
            {
                Id = plotData.plot.Id,
                siteid = plotData.plot.siteid,
                plot_ref = plotData.plot.callref.ToString(),
                plot_status = plotData.plot.status,
                deleted = plotData.plot.deleted,
                TenantId = plotData.plot.TenantId,
                site_name = plotData.site?.site_name,
                Company = plotData.site?.company,
                Colours = plotColours,
                Services = plotServices
            };

            return new PagedResultDto<PlotDetailsDto>(1, new List<PlotDetailsDto> { result });
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException("An error occurred while retrieving plot details.", ex);
        }
    }
    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<PlotDetailsDto>> GetPlotServiceDetailsTablet(string plotId)
    {
        try
        {
            int intplotId = Convert.ToInt32(plotId);

            // 1. Load the base plot with site info
            var plotData = await (from plot in _plotServiceRepository.GetAll()
                                  where plot.Id == intplotId && plot.deleted == false
                                  join site in _siteRepository.GetAll() on plot.siteid equals site.Id into siteJoin
                                  from site in siteJoin.DefaultIfEmpty()
                                  select new
                                  {
                                      plot,
                                      site
                                  }).FirstOrDefaultAsync();

            if (plotData == null)
            {
                return new PagedResultDto<PlotDetailsDto>(0, new List<PlotDetailsDto>());
            }

            // 2. Load plot_colours and join colours table (in memory)
            var plotColours = await (from pc in _plot_coloursRepository.GetAll()
                                     where pc.plotid == intplotId
                                     join color in _coloursRepository.GetAll() on pc.Colour_ID equals color.Id into colorJoin
                                     from color in colorJoin.DefaultIfEmpty()
                                     select new PlotColourDto
                                     {
                                         ID = pc.Id,
                                         Service_name = pc.Service_name,
                                         Sub_Service_Name = pc.Sub_Service_Name,
                                         Colour_ID = pc.Colour_ID,
                                         plotid = pc.plotid,
                                         TenantId = pc.TenantId,
                                         ColourName = color != null ? color.colour : null,
                                         RGB = color != null ? color.rgb.ToString() : null
                                     }).ToListAsync();

            // 3. Load plot_service data
            var plotServices = await _plotServiceRepository.GetAll()
                .Where(s => s.plotid == intplotId)
                .Select(s => new PlotServiceDto
                {
                    id = s.Id,
                    serviceID = s.serviceID,
                    price = s.price,
                    houseID = s.houseID,
                    service_name = s.service_name,
                    priority = s.priority,
                    plotid = s.plotid,
                    jobid = s.jobid,
                    status = s.status,
                    siteid = s.siteid,
                    deleted = s.deleted,
                    assignedid = s.assignedid,
                    scheduled = s.scheduled,
                    completed = s.completed,
                    sell = s.sell,
                    time = s.time,
                    calloffid_remove = s.calloffid_remove,
                    assigned = s.assigned,
                    callref = s.callref,
                    inisitals = s.inisitals,
                    permetre = s.permetre,
                    qty = s.qty,
                    unit_cost = s.unit_cost,
                    qty_complete = s.qty_complete,
                    duplicated = s.duplicated,
                    last_update = s.last_update,
                    TenantId = s.TenantId
                }).ToListAsync();

            // 4. Compose the final result
            var result = new PlotDetailsDto
            {
                Id = plotData.plot.Id,
                siteid = plotData.plot.siteid,
                plot_ref = plotData.plot.callref.ToString(),
                plot_status = plotData.plot.status,
                deleted = plotData.plot.deleted,
                TenantId = plotData.plot.TenantId,
                site_name = plotData.site?.site_name,
                Company = plotData.site?.company,
                Colours = plotColours,
                Services = plotServices
            };

            return new PagedResultDto<PlotDetailsDto>(1, new List<PlotDetailsDto> { result });
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException("An error occurred while retrieving plot details.", ex);
        }
    }

    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<CalloffForView>> UpdateTabletNote(string calloffId, string noteText)
    {
        try
        {
            int intcalloffId = Convert.ToInt32(calloffId);

            var calloff = await _calloffRepository.FirstOrDefaultAsync(x => x.Id == intcalloffId && x.deleted == 0);
            if (calloff == null)
            {
                throw new UserFriendlyException("Calloff not found.");
            }

            calloff.tabletnotes = noteText;
            await _calloffRepository.UpdateAsync(calloff);

            var result = new CalloffForView
            {
                Id = calloff.Id,
                tabletnotes = calloff.tabletnotes
            };

            return new PagedResultDto<CalloffForView>(1, new List<CalloffForView> { result });
        }
        catch (Exception ex)
        {
            Logger.Error("An error occurred while updating tablet note.", ex);
            throw new UserFriendlyException("An error occurred while processing your request. Please try again.");
        }
    }

    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<CalloffForView>> GetTabletMyNotes(string calloffId)
    {
        try
        {
            int intcalloffId = Convert.ToInt32(calloffId);

            var filteredcalloff = _calloffRepository
                .GetAll()
                .Where(x => x.Id == intcalloffId
                         && x.deleted == 0);

            var query = from calloff in filteredcalloff
                        join site in _siteRepository.GetAll() on calloff.siteid equals site.Id into siteJoined
                        from site in siteJoined.DefaultIfEmpty()
                        select new CalloffForView
                        {
                            Id = calloff.Id,
                            tabletnotes = calloff.tabletnotes
                        };

            var totalCount = await filteredcalloff.CountAsync();

            var resultList = await query.ToListAsync();

            return new PagedResultDto<CalloffForView>(totalCount, resultList);
        }
        catch (Exception ex)
        {
            Logger.Error("An error occurred while retrieving calloff details.", ex);
            throw new UserFriendlyException("An error occurred while processing your request. Please try again.");
        }
    }
    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<CalloffForView>> GetCalloffDetailsTablet(string calloffId)
    {
        int intcalloffId = Convert.ToInt32(calloffId);

        var filteredcalloff = _calloffRepository
            .GetAll()
            .Where(x => x.Id == intcalloffId
                     && x.deleted == 0);

        var query = from calloff in filteredcalloff
                    join site in _siteRepository.GetAll() on calloff.siteid equals site.Id into siteJoined
                    from site in siteJoined.DefaultIfEmpty()
                    orderby calloff.callref
                    select new CalloffForView
                    {
                        Id = calloff.Id,
                        siteid = calloff.siteid,
                        callref = calloff.callref,
                        status = calloff.status,
                        datescheduled = calloff.datescheduled.ToShortDateString(),
                        SiteNotes = site.notes_site,
                        deleted = calloff.deleted,
                        site_name = site != null ? site.site_name : null,
                        Company = site != null ? site.company : null,
                        totalprice = calloff.totalprice.ToString()
                    };

        var totalCount = await filteredcalloff.CountAsync();

        var resultList = await query.ToListAsync();

        return new PagedResultDto<CalloffForView>(totalCount, resultList);
    }

    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<CalloffForView>> GetOpenedJobs(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);

        var filteredcalloff = _calloffRepository
            .GetAll()
            .Where(x => x.staffid == 18
                     && x.status != 10
                     && x.datescheduled.Year == 2022);

        var query = from calloff in filteredcalloff
                    join site in _siteRepository.GetAll() on calloff.siteid equals site.Id into siteJoined
                    from site in siteJoined.DefaultIfEmpty()
                    orderby calloff.callref
                    select new CalloffForView
                    {
                        Id = calloff.Id,
                        siteid = calloff.siteid,
                        callref = calloff.callref,
                        status = calloff.status,
                        datescheduled= calloff.datescheduled.ToShortDateString(),
                        SiteNotes = site.notes_site,
                        deleted = calloff.deleted,
                        site_name = site != null ? site.site_name : null
                    };

        var totalCount = await filteredcalloff.CountAsync();

        var resultList = await query.ToListAsync();

        return new PagedResultDto<CalloffForView>(totalCount, resultList);
    }

    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<GetPlotServiceForViewDto>> GetCompletedJobs(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);
        var filteredPlot = _plotServiceRepository
          .GetAll()
          .Where(x => x.assignedid == 18
                   && x.status == 10
                   && x.scheduled.Year == 2021
                   && x.scheduled.Month == 5)
          .OrderBy(o => o.plotid);
         
        var pagedAndFilteredPlot = filteredPlot;
        var Plot =
            from o in pagedAndFilteredPlot
            select new
            {
                //o.Id,
                o.Id,
                o.siteid,
                o.callref,
                o.plotid,
                o.status,
                o.deleted,
          
            };

        var totalCount = await filteredPlot.CountAsync();

        var dbList = await Plot.ToListAsync();
        var results = new List<GetPlotServiceForViewDto>();
        foreach (var o in dbList)
        {
            var res = new GetPlotServiceForViewDto()
            {
                PlotService = new Plot_serviceDto
                {
                    id = o.Id,
                    siteid = o.siteid,
                    plotid=o.plotid,
             
                    status = o.status,
                    deleted = o.deleted,
                
              
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetPlotServiceForViewDto>(totalCount, results);
    }
    [AbpAllowAnonymous]
    public virtual async Task<PagedResultDto<Sites.Dtos.GetSiteForViewDto>> GetSiteNotes(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);
        var filteredNotes = _siteRepository
          .GetAll()
          .Where(x => x.Id == inSiteId
                   && x.deleted == false);


        var pagedAndFilteredNotes = filteredNotes;
        var Plot =
            from o in pagedAndFilteredNotes
            select new
            {
                //o.Id,
                o.Id,
                o.notes_ext_frames,
                o.notes_int_frames,
                o.notes_part_skiting,
                o.notes_preplaster,
                o.notes_Sanitary,
                o.notes_site,
                o.calloff_notice,
                o.notes_internal,
                o.deleted,

            };

        var totalCount = await filteredNotes.CountAsync();

        var dbList = await Plot.ToListAsync();
        var results = new List<Sites.Dtos.GetSiteForViewDto>();
        foreach (var o in dbList)
        {
            var res = new Sites.Dtos.GetSiteForViewDto()
            {
                Site = new SiteDto
                {
                    Id = o.Id,
                    notes_preplaster = o.notes_preplaster,
                    notes_ext_frames=o.notes_ext_frames,
                    notes_int_frames = o.notes_int_frames,
                    notes_Sanitary= o.notes_Sanitary,
                    notes_part_skiting=o.notes_part_skiting,
                    notes_site=o.notes_site,
                    notes_internal=o.notes_internal,
                    calloff_notice=o.calloff_notice,
                    deleted = o.deleted,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<Sites.Dtos.GetSiteForViewDto>(totalCount, results);
    }
    public virtual async Task<PagedResultDto<GetCalloffForViewDto>> GetSitePartCompleteById(string siteid)
    {
        if (!int.TryParse(siteid, out int insiteid))
        {
            throw new ArgumentException("Invalid site ID.");
        }

        try
        {
            var query = _calloffRepository.GetAll()
                                   .Where(ps => ps.siteid == insiteid &&
                 (ps.status == 9) && (ps.typeid == 0 || ps.typeid == 9) &&
                 ps.deleted == 0);
            var totalCount = await query.CountAsync();
            var dbList = await query.ToListAsync();

            var results = dbList.Select(item => new GetCalloffForViewDto
            {
                Calloff = new CalloffDto
                {
                    Id = item.Id,
                    datescheduled = item.datescheduled,
                    staff = item.staff,
                    callref = item.callref,
                    typeid = item.typeid,
                    deleted = item.deleted,
                    status = item.status,
                    plot_description = item.plot_description,
                    service_description=item.service_description,

                }
            }).ToList();

            return new PagedResultDto<GetCalloffForViewDto>(totalCount, results);
        }
        catch (Exception e)
        {
            // Log the exception (using a logger if available)
            throw new Exception($"Error retrievingfor site ID {siteid}: {e.Message}", e);
        }
    }
    public virtual async Task<PagedResultDto<GetCalloffForViewDto>> GetSiteTagetCalloffs(string siteid)
    {
        if (!int.TryParse(siteid, out int insiteid))
        {
            throw new ArgumentException("Invalid site ID.");
        }

        try
        {
            var query = from calloff in _calloffRepository.GetAll()
                        join site in _siteRepository.GetAll()
                        on calloff.siteid equals site.Id into siteGroup
                        from site in siteGroup.DefaultIfEmpty() // Left join
                        where calloff.siteid == insiteid
                              && (calloff.status == 4 || calloff.status == 6)
                              && (calloff.typeid == 0 || calloff.typeid == 9)
                              && calloff.deleted == 0
                        orderby calloff.Id descending
                        select new GetCalloffForViewDto
                        {
                            Calloff = new CalloffDto
                            {
                                Id = calloff.Id,
                                datescheduled = calloff.datescheduled,
                                staff = calloff.staff,
                                callref = calloff.callref,
                                typeid = calloff.typeid,
                                deleted = calloff.deleted,
                                status = calloff.status,
                                duration = calloff.duration,
                                siteid = calloff.siteid,
                                service_description = calloff.service_description,
                                slot = calloff.slot,
                                totalprice = calloff.totalprice,
                                start_time = calloff.start_time,
                                requested_by = calloff.requested_by,
                                created_by = calloff.created_by,
                                job_notes = calloff.job_notes,
                                notes = calloff.notes,
                                notesprice = calloff.notesprice
                            },
                            Site = site == null ? null : new SiteDto
                            {
                                Id = site.Id,
                                company = site.company,
                                site_name = site.site_name,
                                customerid = site.customerid
                            }
                        };

            var totalCount = await query.CountAsync();
            var results = await query.ToListAsync();

            return new PagedResultDto<GetCalloffForViewDto>(totalCount, results);
        }
        catch (Exception e)
        {
            throw new Exception($"Error retrieving site data for ID {siteid}: {e.Message}", e);
        }
    }


    public virtual async Task<PagedResultDto<GetCalloffForViewDto>> GetSiteExestingCalloffById(string siteid)
    {
        if (!int.TryParse(siteid, out int insiteid))
        {
            throw new ArgumentException("Invalid site ID.");
        }

        try
        {
            var query = _calloffRepository.GetAll()
                                   .Where(ps => ps.siteid == insiteid && ps.deleted == 0
          && (ps.typeid == 0 || ps.typeid == 9)
          && (ps.status == 4 || ps.status == 6)).OrderByDescending(ps => ps.Id); ;
            var totalCount = await query.CountAsync();
            var dbList = await query.ToListAsync();

            var results = dbList.Select(item => new GetCalloffForViewDto
            {
                Calloff = new CalloffDto
                {
                    Id = item.Id,
                    datescheduled = item.datescheduled,
                    staff = item.staff,
                    callref = item.callref,
                    typeid = item.typeid,
                    deleted = item.deleted,
                    status = item.status,
                }
            }).ToList();

            return new PagedResultDto<GetCalloffForViewDto>(totalCount, results);
        }
        catch (Exception e)
        {
            // Log the exception (using a logger if available)
            throw new Exception($"Error retrievingfor site ID {siteid}: {e.Message}", e);
        }
    }


     
    public virtual async Task<PagedResultDto<GetPlotServiceForViewDto>> GetPlotServicesById(string plotid)
    {
        if (!int.TryParse(plotid, out int inplotid))
        { 
            throw new ArgumentException("Invalid Plot ID.");
        }

        try
        {
            var query = _plotServiceRepository.GetAll()
                                   .Where(ps => ps.plotid == inplotid);
            var totalCount = await query.CountAsync();
            var dbList = await query.ToListAsync();

            var results = dbList.Select(item => new GetPlotServiceForViewDto
            {
                PlotService = new Plot_serviceDto
                {
                    id=item.Id,
                    plotid=item.plotid,
                    service_name = item.service_name,
                    unit_cost=item.unit_cost,
                    qty = item.qty,
                    price = item.price,
                    callref = item.callref,
                    scheduled = item.scheduled,
                    assigned = item.assigned,
                    completed = item.completed,
                    houseID= item.houseID,
                    status=item.status,


                }
            }).ToList();

            return new PagedResultDto<GetPlotServiceForViewDto>(totalCount, results);
        }
        catch (Exception e)
        {
            // Log the exception (using a logger if available)
            throw new Exception($"Error retrieving plot services for Plot ID {plotid}: {e.Message}", e);
        }
    }
    public virtual async Task<PagedResultDto<GetHouseServiceForViewDto>> GetHouseServicesByHouseId(string houseId)
    {
        // If you want a hard-coded houseID = 21033, you can skip parsing the input and use 21033 directly.
        // For a dynamic approach, parse the input like this:
        if (!int.TryParse(houseId, out int inHouseId))
        {
            throw new ArgumentException("Invalid House ID.");
        }

        try
        {
            // If you want strictly houseID = 21033, replace inHouseId with 21033 below.
            // Otherwise, this uses whatever was passed into the method.
            var query = _houseServiceRepository.GetAll()
                .Where(hs => hs.houseID == inHouseId && hs.deleted==false);

            var totalCount = await query.CountAsync();
            var dbList = await query.ToListAsync();

            var results = dbList.Select(item => new GetHouseServiceForViewDto
            {
                HouseService = new House_serviceDto
                {
                    Id=item.Id,
                    service_name = item.service_name,
                    unit_cost = item.unit_cost,
                    qty = item.qty,
                    price = item.price,
                    deleted=item.deleted,
                    houseID = item.houseID,
                    permetre=item.permetre,
                    sell= item.sell,
                    //callref = item.callref,
                    //scheduled = item.scheduled,
                    //assigned = item.assigned,
                    //completed = item.completed,

                    //status = item.status,
                    // Add any other relevant fields here.
                }
            }).ToList();

            return new PagedResultDto<GetHouseServiceForViewDto>(totalCount, results);
        }
        catch (Exception e)
        {
            // Log the exception if you have a logging framework
            throw new Exception($"Error retrieving house services for House ID {houseId}: {e.Message}", e);
        }
    }

    public virtual async Task<PagedResultDto<GetPlotServiceForViewDto>> GetPlotEditCalloffById(string plotid)
    {
        // First, ensure plotid isn't null or an empty string
        if (string.IsNullOrWhiteSpace(plotid))
        {
            throw new ArgumentException("Plot ID cannot be null or empty.");
        }

        // Then ensure it's a valid integer
        if (!int.TryParse(plotid, out int inplotid))
        {
            throw new ArgumentException("Invalid Plot ID.");
        }

        try
        {
            // Query the plot services
            var query = from ps in _plotServiceRepository.GetAll().AsNoTracking()
                        where ps.plotid == inplotid
                        let childAudit = _auditRepository.GetAll()
                            .Where(a => a.type == 15 && a.customerid == ps.Id)
                            .OrderByDescending(a => a.Id)
                            .FirstOrDefault()
                        orderby ps.priority
                        select new
                        {
                            ps.service_name,
                            // Safely pull fields from childAudit
                            Description = childAudit != null ? childAudit.description : string.Empty,
                            FullName = childAudit != null ? childAudit.fullname : string.Empty,
                            Date = childAudit != null ? childAudit.date : (DateTime?)null,

                            // Example: MoreInfo is set to true if assignedid is not null
                            MoreInfo = ps.assignedid != null,
                            CallRef = ps.callref,
                            Psid = ps.Id
                        };

            // Materialize the query
            var totalCount = await query.CountAsync();
            var dbList = await query.ToListAsync();

            // Map the results into your DTOs
            var results = dbList.Select(item => new GetPlotServiceForViewDto
            {
                PlotService = new Plot_serviceDto
                {
                    service_name = item.service_name,
                    Description = item.Description,
                    FullName = item.FullName,
                    Date = item.Date,
                    callref = item.CallRef,
                    Psid = item.Psid,
                    // Map the MoreInfo field to your DTO
                    MoreInfo = item.MoreInfo
                }
            }).ToList();

            // Return paged result
            return new PagedResultDto<GetPlotServiceForViewDto>(totalCount, results);
        }
        catch (Exception e)
        {
            // Log if you have a logger
            throw new Exception($"Error retrieving plot services for Plot ID {plotid}: {e.Message}", e);
        }
    }
    [HttpPost]
    [AbpAllowAnonymous]
    public async Task UploadEvidence(IFormFile file, string plotId)
    {
        try
        {
            if (file == null || file.Length == 0)
                throw new UserFriendlyException("No file was uploaded.");

            if (!int.TryParse(plotId, out int intPlotId))
                throw new UserFriendlyException("Invalid plot ID.");

            var fileExtension = Path.GetExtension(file.FileName);
            var fileName = $"Evidence_{plotId}_{DateTime.Now:yyyyMMddHHmmss}{fileExtension}";
            var uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "evidence");

            if (!Directory.Exists(uploadPath))
                Directory.CreateDirectory(uploadPath);

            var filePath = Path.Combine(uploadPath, fileName);
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var evidence = new Evidence
            {
                PlotId = intPlotId,
                PlotName="testplot",
                FilePath = $"uploads/evidence/{fileName}",
                CreatedAt = DateTime.Now,
                TenantId=1
            };

            await _evidencesRepository.InsertAsync(evidence);
        }
        catch (UserFriendlyException ex)
        {
            Logger.Error("A user-friendly error occurred while uploading evidence.", ex);
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("An unexpected error occurred while uploading evidence.", ex);
            throw new UserFriendlyException("An error occurred while uploading the evidence. Please try again.");
        }
    }
    public async Task<PlotPagedResult<Dictionary<string, object>>> GetInitialGridData(
     string siteId, string strpageNumber, string strpageSize)
    {
        try
        {
            int inSiteId = Convert.ToInt32(siteId);
            int pageNumber = int.Parse(strpageNumber);
            int pageSize = int.Parse(strpageSize);

            // Start with the base query
            var query = from plot in _plotRepository.GetAll()
                        join plotService in _plotServiceRepository.GetAll()
                            on plot.Id equals plotService.plotid into plotServices
                        where plot.siteid == inSiteId && !plot.deleted
                        select new
                        {
                            Plot = new
                            {
                                plot.Id,
                                plot.plot_ref,
                                plot.house_name,
                            },
                            Services = plotServices
                                .Where(ps => !ps.deleted)
                                .Select(ps => new
                                {
                                    ps.service_name,
                                    ps.scheduled,
                                    ps.status,
                                    ps.callref,
                                    ps.price,
                                    ps.Id,
                                    ColourData = (from plotColor in _plot_coloursRepository.GetAll()
                                                  join color in _coloursRepository.GetAll()
                                             on plotColor.Colour_ID equals color.Id
                                                  where plotColor.plotid == ps.plotid &&
                                                   plotColor.Service_name == ps.service_name
                                                  select new
                                                  {
                                                      color.rgb
                                                  }).Distinct().ToList()
                                })
                        };

            // Get total count for pagination
            var totalCount = await query.CountAsync();

            // Apply pagination
            var paginatedData = await query
                .OrderBy(x => x.Plot.plot_ref.Length)
                .ThenBy(x => x.Plot.plot_ref)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            // Get service headers with colors
            var serviceColorMap = await (from plotService in _plotServiceRepository.GetAll()
                                         join plotColor in _plot_coloursRepository.GetAll()
                                         on new { plotService.plotid, ServiceName = plotService.service_name }
                                         equals new { plotColor.plotid, ServiceName = plotColor.Service_name }
                                         join color in _coloursRepository.GetAll()
                                         on plotColor.Colour_ID equals color.Id
                                         where plotService.siteid == inSiteId && !plotService.deleted
                                         group color.rgb by plotService.service_name into g
                                         select new
                                         {
                                             ServiceName = g.Key,
                                             Colors = g.Distinct().ToList()
                                         }).ToListAsync();

            var serviceHeaders = serviceColorMap.Select(sc =>
            {
                var serviceName = sc.ServiceName.Replace(" ", string.Empty).Replace("-", string.Empty);
                var uniqueColors = sc.Colors
                    .Select(rgb => $"#{rgb.ToString("X6")}")
                    .Distinct()
                    .ToList();
                return $"{serviceName}:{string.Join(",", uniqueColors)}";
            }).ToList();

            // Transform the data
            var results = new List<Dictionary<string, object>>();
            foreach (var item in paginatedData)
            {
                var plotDict = new Dictionary<string, object>
            {
                { "plotid", item.Plot.Id },
                { "plot_Number", item.Plot.plot_ref?.PadRight(10) ?? "".PadRight(10) },
                { "house_Type", item.Plot.house_name?.PadRight(30) ?? "".PadRight(30) }
            };

                foreach (var service in item.Services)
                {
                    var serviceName = service.service_name.Replace(" ", string.Empty).Replace("-", string.Empty);
                    string formattedValue;

                    if (service.scheduled != DateTime.MinValue && service.scheduled != default(DateTime))
                    {
                        formattedValue = $"{service.status};{service.callref};{service.Id};{service.price:F2};{service.scheduled:dd/MM};{(service.status > 5 ? 1 : 0)};{(service.status > 0 ? 1 : 0)}";
                    }
                    else
                    {
                        formattedValue = $"{service.status};{service.callref};{service.Id};{service.price:F2}";
                    }

                    var hexColors = service.ColourData
                        .Select(c => $"#{c.rgb.ToString("X6")}")
                        .Distinct()
                        .ToList();

                    if (hexColors.Any())
                    {
                        formattedValue = $"{formattedValue}:{string.Join(",", hexColors)}";
                    }

                    plotDict[serviceName] = formattedValue;
                }

                results.Add(plotDict);
            }

            return new PlotPagedResult<Dictionary<string, object>>
            {
                TotalCount = totalCount,
                Data = results,
                ExtraInfo = string.Join("|", serviceHeaders)
            };
        }
        catch (Exception ex)
        {
            //_logger.Error($"Error in GetInitialGridData: {ex.Message}", ex);
            throw new UserFriendlyException("An error occurred while fetching initial grid data.");
        }
    }
    public async Task<List<string>> GetPlotNamesBySiteId(string siteId)
    {
        try
        {
            int inSiteId = Convert.ToInt32(siteId);

            var plotNames = await _plotRepository.GetAll()
                .Where(plot => plot.siteid == inSiteId && !plot.deleted)
                .OrderBy(plot => plot.plot_ref.Length)
                .ThenBy(plot => plot.plot_ref)
                .Select(plot => plot.plot_ref)
                .ToListAsync();

            return plotNames;
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException("An error occurred while fetching plot names.");
        }
    }

    public async Task<PlotPagedResult<Dictionary<string, object>>> GetFilteredGridData(
    string siteId, string strpageNumber, string strpageSize, string filterService, string filterColor)
    {
        try
        {
            // Default values for pagination
            int pageNumber = string.IsNullOrEmpty(strpageNumber) ? 1 : int.Parse(strpageNumber);
            int pageSize = string.IsNullOrEmpty(strpageSize) ? 10 : int.Parse(strpageSize);
            int inSiteId = Convert.ToInt32(siteId);

            // Normalize filter values
            string normalizedService = filterService?.Replace(" ", string.Empty).Replace("-", string.Empty);

            // Convert filterColor from Hex to Integer (for comparison with 'rgb' column)
            int? filterColorInt = null;
            if (!string.IsNullOrEmpty(filterColor) && filterColor.StartsWith("#"))
            {
                filterColorInt = Convert.ToInt32(filterColor.TrimStart('#'), 16);
            }

            // Start with the base query
            var query = from plot in _plotRepository.GetAll()
                        join plotService in _plotServiceRepository.GetAll()
                            on plot.Id equals plotService.plotid into plotServices
                        where plot.siteid == inSiteId && !plot.deleted
                        select new
                        {
                            Plot = new
                            {
                                plot.Id,
                                plot.plot_ref,
                                plot.house_name,
                            },
                            Services = plotServices
                                .Where(ps => !ps.deleted)
                                .Select(ps => new
                                {
                                    ps.service_name,
                                    ps.scheduled,
                                    ps.status,
                                    ps.callref,
                                    ps.price,
                                    ps.Id,
                                    ColourData = (from plotColor in _plot_coloursRepository.GetAll()
                                                  join color in _coloursRepository.GetAll()
                                                      on plotColor.Colour_ID equals color.Id
                                                  where plotColor.plotid == ps.plotid &&
                                                        plotColor.Service_name == ps.service_name
                                                  select new
                                                  {
                                                      color.rgb
                                                  }).Distinct().ToList()
                                })
                        };

            // Apply filtering
            if (!string.IsNullOrEmpty(normalizedService) && filterColorInt.HasValue)
            {
                query = query.Where(x =>
                    x.Services.Any(s =>
                        s.service_name.Replace(" ", string.Empty).Replace("-", string.Empty) == normalizedService &&
                        s.ColourData.Any(c => c.rgb == filterColorInt.Value)
                    )
                );
            }
            else if (!string.IsNullOrEmpty(normalizedService))
            {
                query = query.Where(x =>
                    x.Services.Any(s =>
                        s.service_name.Replace(" ", string.Empty).Replace("-", string.Empty) == normalizedService
                    )
                );
            }
            else if (filterColorInt.HasValue)
            {
                query = query.Where(x =>
                    x.Services.Any(s =>
                        s.ColourData.Any(c => c.rgb == filterColorInt.Value)
                    )
                );
            }

            // Get total count for pagination
            var totalCount = await query.CountAsync();

            // Apply pagination
            var paginatedData = await query
                .OrderBy(x => x.Plot.plot_ref.Length)
                .ThenBy(x => x.Plot.plot_ref)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            // Get service headers with colors
            var serviceColorMap = await (from plotService in _plotServiceRepository.GetAll()
                                         join plotColor in _plot_coloursRepository.GetAll()
                                             on new { plotService.plotid, ServiceName = plotService.service_name }
                                             equals new { plotColor.plotid, ServiceName = plotColor.Service_name }
                                         join color in _coloursRepository.GetAll()
                                             on plotColor.Colour_ID equals color.Id
                                         where plotService.siteid == inSiteId && !plotService.deleted
                                         group color.rgb by plotService.service_name into g
                                         select new
                                         {
                                             ServiceName = g.Key,
                                             Colors = g.Distinct().ToList()
                                         }).ToListAsync();

            var serviceHeaders = serviceColorMap.Select(sc =>
            {
                var serviceName = sc.ServiceName.Replace(" ", string.Empty).Replace("-", string.Empty);
                var uniqueColors = sc.Colors
                    .Select(rgb => $"#{rgb:X6}") // Ensure it formats correctly as a hex string
                    .Distinct()
                    .ToList();
                return $"{serviceName}:{string.Join(",", uniqueColors)}";
            }).ToList();

            // Transform the data
            var results = new List<Dictionary<string, object>>();
            foreach (var item in paginatedData)
            {
                var plotDict = new Dictionary<string, object>
            {
                { "plotid", item.Plot.Id },
                { "plot_Number", item.Plot.plot_ref?.PadRight(10) ?? "".PadRight(10) },
                { "house_Type", item.Plot.house_name?.PadRight(30) ?? "".PadRight(30) }
            };

                foreach (var service in item.Services)
                {
                    var serviceName = service.service_name.Replace(" ", string.Empty).Replace("-", string.Empty);
                    string formattedValue;

                    if (service.scheduled != DateTime.MinValue && service.scheduled != default(DateTime))
                    {
                        formattedValue = $"{service.status};{service.callref};{service.Id};{service.price:F2};{service.scheduled:dd/MM};{(service.status > 5 ? 1 : 0)};{(service.status > 0 ? 1 : 0)}";
                    }
                    else
                    {
                        formattedValue = $"{service.status};{service.callref};{service.Id};{service.price:F2}";
                    }

                    var hexColors = service.ColourData
                        .Select(c => $"#{c.rgb:X6}") // Properly formatted hex color
                        .Distinct()
                        .ToList();

                    if (hexColors.Any())
                    {
                        formattedValue = $"{formattedValue}:{string.Join(",", hexColors)}";
                    }

                    plotDict[serviceName] = formattedValue;
                }

                results.Add(plotDict);
            }

            return new PlotPagedResult<Dictionary<string, object>>
            {
                TotalCount = totalCount,
                Data = results,
                ExtraInfo = string.Join("|", serviceHeaders)
            };
        }
        catch (FormatException ex)
        {
            throw new UserFriendlyException($"Invalid color format: {ex.Message}");
        }
        catch (Exception ex)
        {
            //_logger.Error($"Error in GetFilteredGridData: {ex.Message}", ex);
            throw new UserFriendlyException("An error occurred while fetching filtered grid data.");
        }
    }




    // Main method that decides which function to call
    public async Task<PlotPagedResult<Dictionary<string, object>>> GetGridDetailsPaged(
        string siteId, string strpageNumber, string strpageSize, string filterService = null, string filterColor = null)
    {
        try
        {
            if (!string.IsNullOrWhiteSpace(filterService) && !string.IsNullOrWhiteSpace(filterColor))
            {
                return await GetFilteredGridData(siteId, strpageNumber, strpageSize, filterService, filterColor);
            }
            else
            {
                return await GetInitialGridData(siteId, strpageNumber, strpageSize);
            }
        }
        catch (Exception ex)
        {
            //_logger.Error($"Error in GetGridDetailsPaged: {ex.Message}", ex);
            throw;
        }
    }
   
    private async Task<string> FormatServiceData(dynamic service)
    {
        string scheduledDate = service.scheduled?.ToString("dd/MM") ?? "N/A";
        string serviceId = service.Id.ToString();
        int? callRef = service.callref;
        int notesCount = 0;
        int reminderFlag = 0; // Default to 0 (no reminder)

        if (callRef.HasValue && callRef.Value != 0)
        {
            // Count the number of notes associated with this call reference
            notesCount = await _siteNoteRepository.GetAll()
                .Where(c => c.callref == callRef.Value && !c.deleted)
                .CountAsync();

            // Check if a reminder exists for this call reference
            bool reminderExists = await _reminderRepository.GetAll()
                .AnyAsync(r => r.reference == callRef.Value);

            // If a reminder exists, set reminderFlag to 1
            reminderFlag = reminderExists ? 1 : 0;

            return $"{service.status};{serviceId};{callRef.Value};{scheduledDate};{notesCount};{reminderFlag}";
        }

        return $"{service.status};{serviceId};{service.price?.ToString("F2") ?? "N/A"}";
    }
    public virtual async Task<List<dynamic>> GetGridDetails(string siteId)
{
    int inSiteId = Convert.ToInt32(siteId);

    try
    {
        var filteredPlot = _plotRepository
            .GetAll()
            .Where(p => p.siteid == inSiteId && !p.deleted)
            .OrderBy(o => o.plot_ref.Length)
            .ThenBy(o => o.plot_ref);

        var additionalServices = await AddServices(siteId);

        var plots = await filteredPlot.Select(p => new
        {
            p.Id,
            p.house_name,
            p.plot_ref
        }).ToListAsync();

        var results = new List<dynamic>();

        foreach (var plot in plots)
        {
            // Use ExpandoObject to create a dynamic object
            dynamic dynamicPlot = new ExpandoObject();
            var plotDict = (IDictionary<string, object>)dynamicPlot;

            // Add fixed properties
            plotDict["plot_number"] = plot.plot_ref;
            plotDict["house_name"] = plot.house_name;

            // Add dynamic properties
            foreach (var service in additionalServices)
            {
                var serviceName = service.service_name.Replace(" ", string.Empty).Replace("-", string.Empty);
                var scheduledDate = await GetScDate(inSiteId, plot.Id, serviceName);

                if (!string.IsNullOrWhiteSpace(scheduledDate))
                {
                    plotDict[serviceName] = scheduledDate;
                }
            }

            results.Add(dynamicPlot);
        }

        return results;
    }
    catch (Exception e)
    {
        throw new Exception($"An error occurred while fetching grid details: {e.Message}", e);
    }
}


private List<GetPlotExtForViewDto> RemoveEmptyProperties(List<GetPlotExtForViewDto> results)
    {
        if (results == null || !results.Any()) return results;

        var properties = typeof(PlotExtDto).GetProperties();

        foreach (var property in properties)
        {
            bool allValuesNullOrEmpty = results.All(result =>
            {
                var value = property.GetValue(result.Plot);
                return value == null || (value is string str && string.IsNullOrWhiteSpace(str));
            });

            if (allValuesNullOrEmpty)
            {
                foreach (var result in results)
                {
                    property.SetValue(result.Plot, null);
                }
            }
        }

        return results;
    }
    public async Task<string> GetScDate(int siteId, int plotId, string serviceName)
    {
        try
        {
            string normalizedServiceName = serviceName
                .Replace(" ", string.Empty)
                .Replace("-", string.Empty);

            var result = await _plotServiceRepository
                .GetAll()
                .Where(ps =>
                    ps.siteid == siteId &&
                    ps.plotid == plotId &&
                    ps.service_name.Replace(" ", string.Empty).Replace("-", string.Empty) == normalizedServiceName &&
                    !ps.deleted
                )
                .Select(ps => new
                {
                    ps.scheduled,
                    ps.callref,
                    ps.status,
                    ps.price
                })
                .FirstOrDefaultAsync();

            if (result == null)
            {
                return "";
            }

            if (result.callref != null && result.callref != 0)
            {
                // Count the number of notes in the site note table for the given call reference
                int notesCount = await _siteNoteRepository
                    .GetAll()
                    .Where(c => c.callref == result.callref && !c.deleted)
                    .CountAsync();

                // Check if a reminder exists for this call reference
                bool reminderExists = await _reminderRepository
                    .GetAll()
                    .AnyAsync(r => r.reference == result.callref);

                // If a reminder exists, set reminderFlag to 1, otherwise 0
                int reminderFlag = reminderExists ? 1 : 0;

                string scheduledDate = result.scheduled.ToString("dd/MM") ?? "N/A";

                return $"{result.status};{result.callref};{scheduledDate};{notesCount};{reminderFlag}";
            }

            return $"{result.status};{result.price.ToString("F2") ?? "N/A"}";
        }
        catch (Exception e)
        {
            // Log the error if needed
            Console.WriteLine($"An error occurred while fetching the scheduled date: {e.Message}");
            return "Error occurred while fetching data";
        }
    }

    public async Task<DateTime?> GetscheduledDate(int siteId, int plotId, string serviceName)
    {
        try
        {
            // Query the plot_service table to find the matching scheduled date
            var scheduledDate = await _plotServiceRepository
                .GetAll()
                .Where(ps =>
                    ps.siteid == siteId && ps.plotid == plotId && ps.service_name == serviceName
                )
                .Select(ps => ps.scheduled)
                .FirstOrDefaultAsync();

            return scheduledDate; // Return the scheduled date or null if not found
        }
        catch (Exception e)
        {
            // Log or handle the exception
            Console.WriteLine($"An error occurred while fetching the scheduled date: {e.Message}");
            return null;
        }
    }

    public async Task<List<Plot_serviceDto>> AddServices(string siteId)
    {
        int inSiteId = Convert.ToInt32(siteId);
              var result = await _plotServiceRepository
                .GetAll()
                .Where(ps => ps.siteid == inSiteId)
                .GroupBy(ps => new { ps.service_name, ps.priority })
                .Select(g => new Plot_serviceDto
                {
                    service_name = g.Key.service_name,
                    priority = g.Key.priority,
                })
                .OrderBy(sp => sp.priority)
                .ToListAsync();
            return result;
        
    }
    public async Task<int> createReminder(RemindersDto input)
    {
        try
        {
            if (string.IsNullOrEmpty(input.reference.ToString()))
            {
                throw new UserFriendlyException("Reminders reference is required.");
            }

            //if (input.siteid <= 0)
            //{
            //    throw new UserFriendlyException("Invalid site ID.");
            //}

            //if (input.houseid <= 0)
            //{
            //    throw new UserFriendlyException("Invalid house ID.");
            //}

            var reminder = new Reminders
            {
                reference = input.reference,
                description = input.description,
                date = input.date,
                ignore = input.ignore,
                repeat = input.repeat,
                deleted = input.deleted,
                remove = input.remove,
                notes = input.notes,
                type=input.type,
            };
            var insertedReminder = await _reminderRepository.InsertAsync(reminder);

            await CurrentUnitOfWork.SaveChangesAsync();

            return insertedReminder.Id;
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error saving new plot", ex);
            throw new UserFriendlyException("An error occurred while saving the plot. Please try again.");
        }
    }
    [HttpDelete]
    public async Task DeleteCallOff(int reference)
    {
        try
        {
            if (reference == 0)
            {
                throw new UserFriendlyException("Invalid reference. Reference must not be 0.");
            }

            var plotServices = await _plotServiceRepository
                .GetAll()
                .Where(r => r.callref == reference)
                .ToListAsync();

            if (plotServices == null || !plotServices.Any())
            {
                throw new UserFriendlyException($"No plot services found with reference = {reference}.");
            }

            foreach (var plotService in plotServices)
            {
                plotService.callref = 0;
                plotService.status = 0;
                await _plotServiceRepository.UpdateAsync(plotService);
            }

            var calloffs = await _calloffRepository
                .GetAll()
                .Where(c => c.callref == reference)
                .ToListAsync();

            foreach (var calloff in calloffs)
            {
                calloff.deleted = 1;     
                await _calloffRepository.UpdateAsync(calloff);
            }

            // Save all changes
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error updating plot service and soft deleting calloff records", ex);
            throw new UserFriendlyException("An error occurred while updating the plot service and calloff records. Please try again.");
        }
    }


    [HttpDelete]
     public async Task DeleteReminder(int reference)
        {
            try
            {

                var reminder = await _reminderRepository.FirstOrDefaultAsync(r => r.reference == reference);
                if (reminder == null)
                {
                    throw new UserFriendlyException($"No reminder found with reference = {reference}.");
                }
                await _reminderRepository.DeleteAsync(reminder);
                await CurrentUnitOfWork.SaveChangesAsync();
            }
            catch (UserFriendlyException)
            {
                //throw; Error deleting the reminder
            }
            catch (Exception ex)
            {
                Logger.Error("Error deleting the reminder", ex);
                throw new UserFriendlyException("An error occurred while deleting the reminder. Please try again.");
            }
        }
    [HttpGet]
    public async Task<int?> GetCalloffId(string reference)
    {
        try
        {
            if(string.IsNullOrEmpty(reference))
            {
                throw new UserFriendlyException("Invalid reference.");
            }
            //if (reference <= 0)
            //{
            //    throw new UserFriendlyException("Invalid reference.");
            //}
            int IntReference = Convert.ToInt32(reference);
            var _calloff = await _calloffRepository.GetAll()
                              .Where(c => c.callref == IntReference)
                              .FirstOrDefaultAsync();

            if (_calloff == null)
            {
                throw new UserFriendlyException("No calloff found with the given reference.");
            }

            return _calloff.Id;
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error retrieving calloff ID", ex);
            throw new UserFriendlyException("An error occurred while retrieving the calloff ID. Please try again.");
        }
    }
   
    [HttpGet]
    public async Task<PlotServiceData> GetPlotServiceData(string PloiId, string service_name)
    {
        try
        {
            if (string.IsNullOrEmpty(PloiId))
            {
                throw new UserFriendlyException("Invalid PloiId. Please provide a valid Plot ID.");
            }

            if (string.IsNullOrEmpty(service_name))
            {
                throw new UserFriendlyException("Service name cannot be empty.");
            }

            int IntReference = Convert.ToInt32(PloiId);

            var plotHouseId = await _plotRepository.GetAll()
                .Where(c => c.Id == IntReference)
                .Select(c => c.houseid)
                .FirstOrDefaultAsync();

            if (plotHouseId == null)
            {
                throw new UserFriendlyException($"No plot found with the given ID: {PloiId}.");
            }

            var houseService = await _houseServiceRepository.GetAll()
                .Where(c => c.houseID == plotHouseId && c.service_name == service_name)
                .Select(c => new PlotServiceData
                {
                    unit_cost = c.unit_cost,
                    Qty = c.qty,
                    TotalPrice = c.price
                })
                .FirstOrDefaultAsync();

            return houseService ?? new PlotServiceData { unit_cost = 0, Qty = 0, TotalPrice = 0 };
        }
        catch (Exception ex)
        {
            Logger.Error("Error retrieving house service", ex);
            return new PlotServiceData { unit_cost = 0, Qty = 0, TotalPrice = 0 };
        }
    }

    public class PlotServiceData
    {
        public decimal unit_cost { get; set; }
        public int Qty { get; set; }
        public decimal TotalPrice { get; set; }
    }


    public async Task<int> SaveNewPlot(PlotDto input)
    {
        try
        {
            if (string.IsNullOrEmpty(input.plot_ref))
            {
                throw new UserFriendlyException("Plot reference is required.");
            }

            if (input.siteid <= 0)
            {
                throw new UserFriendlyException("Invalid site ID.");
            }

            if (input.houseid <= 0)
            {
                throw new UserFriendlyException("Invalid house ID.");
            }

            var plot = new Plot
            {
                siteid = input.siteid,
                plot_ref = input.plot_ref,
                houseid = input.houseid,
                plot_status = input.plot_status,
                customerid = input.customerid,
                deleted = input.deleted,
                house_name = input.house_name,
                tmp = input.tmp,
            };
            var insertedPlot = await _plotRepository.InsertAsync(plot);

            await CurrentUnitOfWork.SaveChangesAsync();

            return insertedPlot.Id; 
        }
        catch (UserFriendlyException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Error("Error saving new plot", ex);
            throw new UserFriendlyException("An error occurred while saving the plot. Please try again.");
        }
    }
    [HttpPost]
    public async Task UpdatePlot([FromBody] PlotDto plotDto)
    {
        var plot = await _plotRepository.GetAsync(plotDto.Id);
        if (plot == null)
        {
            throw new UserFriendlyException("Plot not found.");
        }

        plot.plot_ref = plotDto.plot_ref;
        plot.houseid = plotDto.houseid;
        plot.plot_status = plotDto.plot_status;
        plot.customerid = plotDto.customerid;
        plot.deleted = plotDto.deleted;
        plot.siteid = plotDto.siteid;
        plot.house_name = plotDto.house_name;
        plot.tmp = plotDto.tmp;

        await _plotRepository.UpdateAsync(plot);
    }
    public async Task SaveNewPlotService(CreateOrEditPlot_serviceDto input)
    {
        try
        {
            var plotService = new Plot_service
            {
                assignedid = input.assignedid,
                scheduled = input.scheduled,
                completed = input.completed,
                service_name=input.service_name,
                siteid=input.siteid,
                houseID=input.houseID,
                priority=input.priority,
                plotid=input.plotid,
                price=input.price,
                sell = input.sell,
                time = input.time,
                calloffid_remove = input.calloffid_remove,
                assigned = input.assigned,
                callref = input.callref,
                inisitals = input.inisitals,
                permetre = input.permetre,
                qty = input.qty,
                unit_cost = input.unit_cost,
                qty_complete = input.qty_complete,
                duplicated = input.duplicated,
            };

            await _plotServiceRepository.InsertAsync(plotService);

            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException("Error saving new plot service", ex.Message);
        }
    }
    public async Task SaveNewPlotServicemultiple(Plot_serviceDto input)
    {
        try
        {
            if (input.houseID == 0)
            {
                var houseIdFromPlot = await _plotRepository.GetAll()
                    .Where(c => c.Id == input.plotid)
                    .Select(c => c.houseid)
                    .FirstOrDefaultAsync();

                if (houseIdFromPlot > 0)
                {
                    input.houseID = houseIdFromPlot;
                }
                else
                {
                    throw new UserFriendlyException($"No houseID found for plotId {input.plotid}");
                }
            }

            var plotService = new Plot_service
            {
                assignedid = input.assignedid,
                scheduled = input.scheduled,
                completed = input.completed,
                service_name = input.service_name,
                siteid = input.siteid,
                houseID = input.houseID, 
                priority = input.priority,
                plotid = input.plotid,
                price = input.price,
                sell = input.sell,
                time = input.time,
                calloffid_remove = input.calloffid_remove,
                assigned = input.assigned,
                callref = input.callref,
                inisitals = "0",
                permetre = input.permetre,
                qty = input.qty,
                unit_cost = input.unit_cost,
                qty_complete = input.qty_complete,
                duplicated = input.duplicated,
            };

            await _plotServiceRepository.InsertAsync(plotService);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            throw new UserFriendlyException("Error saving new plot service", ex.Message);
        }
    }

    [HttpPost]
    public async Task UpdatePlotService([FromBody] Plot_serviceDto plotServiceDto)
    {
        var plotService = await _plotServiceRepository.GetAsync(plotServiceDto.id);
        if (plotService == null)
        {
            throw new UserFriendlyException("Plot service not found.");
        }

        plotService.service_name = plotServiceDto.service_name;
        plotService.price = plotServiceDto.price;
        plotService.unit_cost = plotServiceDto.unit_cost;
        plotService.qty = plotServiceDto.qty;
        plotService.callref = plotServiceDto.callref;
        plotService.assigned = plotServiceDto.assigned;

        await _plotServiceRepository.UpdateAsync(plotService);
    }

    [HttpPost]
    public async Task DeletePlotAsync(string plotId)
    {
        try
        {
            int intPlotId = Convert.ToInt32(plotId);

            var plot = await _plotRepository.FirstOrDefaultAsync(p => p.Id == intPlotId);
            if (plot == null)
            {
                throw new UserFriendlyException($"Plot with ID {plotId} does not exist.");
            }
            plot.deleted = true;
            await _plotRepository.UpdateAsync(plot);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            Logger.Error($"Error performing soft delete for plot ID {plotId}", ex);
            throw new UserFriendlyException("An error occurred while trying to delete the plot. Please try again.");
        }
    }
   
    public virtual async Task<PagedResultDto<GetPlotServiceForViewDto>> GetPlotServiceDetails(
        string siteId
    )
    {
        int inSiteId = Convert.ToInt32(siteId);

        // Filter by site ID
        var filteredPlotService = _plotServiceRepository
            .GetAll()
            .Where(x => x.siteid == inSiteId && x.deleted == false);

        try
        {
            // Group by service_name and priority and order by priority
            var groupedPlotService = filteredPlotService
                .GroupBy(x => new { x.service_name, x.priority })
                .Select(g => new { g.Key.service_name, g.Key.priority })
                .OrderBy(x => x.priority);

            // Fetch the data from the database
            var dbList = await groupedPlotService.ToListAsync();

            // Map results to DTOs
            var results = dbList
                .Select(o => new GetPlotServiceForViewDto
                {
                    PlotService = new Plot_serviceDto
                    {
                        service_name = o.service_name,
                        priority = o.priority,
                    },
                })
                .ToList();

            // Return the paginated result
            return new PagedResultDto<GetPlotServiceForViewDto>(results.Count, results);
        }
        catch (Exception e)
        {
            var st = e.Message;
            throw;
        }
    }

    [HttpGet]
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersByCompanyName(
        string companyName
    )
    {
        var query =
            from customer in _customerRepository.GetAll()
            where customer.deleted == false && customer.company.Contains(companyName)
            select new { Customer = customer };

        var totalCount = await query.CountAsync();
        var dbList = await query.ToListAsync();
        var results = dbList
            .Select(item => new GetCustomerForViewDto
            {
                Customer = new CustomerDto
                {
                    CustomerId = item.Customer.Id,
                    company = item.Customer.company,
                    address_1 = item.Customer.address_1,
                },
            })
            .ToList();

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }

    [HttpGet]
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersBySiteName(
        string siteName
    )
    {
        var query =
            from customer in _customerRepository.GetAll()
            join site in _siteRepository.GetAll() on customer.Id equals site.customerid
            where
                customer.deleted == false
                && site.deleted == false
                && site.site_name.Contains(siteName)
            select new { Customer = customer, Site = site };

        var totalCount = await query.CountAsync();
        var dbList = await query.ToListAsync();
        var results = dbList
            .Select(item => new GetCustomerForViewDto
            {
                Customer = new CustomerDto
                {
                    CustomerId = item.Customer.Id,
                    company = item.Customer.company,
                },
                Site = new SiteDto { siteId = item.Site.Id, site_name = item.Site.site_name },
            })
            .ToList();

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }

    [HttpPost]
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersByCalloff(
        string calloff
    )
    {
        var query =
            from customer in _customerRepository.GetAll()
            join site in _siteRepository.GetAll() on customer.Id equals site.customerid
            join calloffItem in _calloffRepository.GetAll() on site.Id equals calloffItem.siteid
            where
                customer.deleted == false
                && site.deleted == false
                && calloffItem.deleted == 1
                && calloffItem.plot_description.Contains(calloff)
            select new
            {
                Customer = customer,
                Site = site,
                Calloff = calloffItem,
            };

        var totalCount = await query.CountAsync();
        var dbList = await query.ToListAsync();
        var results = dbList.Select(item => new GetCustomerForViewDto
        {
            Customer = new CustomerDto
            {
                CustomerId = item.Customer.Id,
                company = item.Customer.company,
                // other properties
            },
            Site = new SiteDto
            {
                siteId = item.Site.Id,
                site_name = item.Site.site_name,
                // other properties
            },
            Calloff = new CalloffDto
            {
                Id = item.Calloff.Id,
                plot_description = item.Calloff.plot_description,
                // other properties
            }
        }).ToList();
        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }
    [HttpGet]
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomers(string companyName, string siteName, string calloff)
    {
        // Validate inputs
        if (string.IsNullOrEmpty(companyName) && string.IsNullOrEmpty(siteName) && string.IsNullOrEmpty(calloff))
        {
            throw new ArgumentException("At least one search parameter must be provided.");
        }

        // Prioritize searches based on provided parameters
        if (!string.IsNullOrEmpty(companyName) && string.IsNullOrEmpty(siteName) && string.IsNullOrEmpty(calloff))
        {
            // Search by customer name only
            return await SearchByCustomer(companyName);
        }
        else if (!string.IsNullOrEmpty(siteName) && string.IsNullOrEmpty(companyName) && string.IsNullOrEmpty(calloff))
        {
            // Search by site name only
            return await SearchSites(siteName);
        }
        else if (!string.IsNullOrEmpty(calloff) && string.IsNullOrEmpty(companyName) && string.IsNullOrEmpty(siteName))
        {
            // Search by calloff reference only
            return await SearchCalloff(calloff);
        }
        else if (!string.IsNullOrEmpty(companyName) && !string.IsNullOrEmpty(siteName) && string.IsNullOrEmpty(calloff))
        {
            // Combined search: customer + site
            return await SearchCustomerAndSite(companyName, siteName);
        }
        else if (!string.IsNullOrEmpty(companyName) && !string.IsNullOrEmpty(calloff) && string.IsNullOrEmpty(siteName))
        {
            // Combined search: customer + calloff
            return await SearchCustomerAndCalloff(companyName, calloff);
        }
        else if (!string.IsNullOrEmpty(siteName) && !string.IsNullOrEmpty(calloff) && string.IsNullOrEmpty(companyName))
        {
            return await SearchSiteAndCalloff(siteName, calloff);
        }
        else if (!string.IsNullOrEmpty(companyName) && !string.IsNullOrEmpty(siteName) && !string.IsNullOrEmpty(calloff))
        {
            return await SearchCustomerSiteAndCalloff(companyName, siteName, calloff);
        }

        return null;
    }

    private async Task<PagedResultDto<GetCustomerForViewDto>> SearchByCustomer(string companyName)
    {
        var query = from customer in _customerRepository.GetAll()
                    where customer.deleted == false && customer.company.Contains(companyName)
                    select new GetCustomerForViewDto
                    {
                        Customer = new CustomerDto
                        {
                            CustomerId = customer.Id,
                            company = customer.company,
                            address_1 = customer.address_1,
                            address_2 = customer.address_2,
                            address_3 = customer.address_3,
                            address_4 = customer.address_4,
                            address_5 = customer.address_5,
                            telephone = customer.telephone,
                            mobile = customer.mobile,
                            contact = customer.contact,
                            email = customer.email,
                            notes = customer.notes,
                            status = customer.status,
                            fax = customer.fax,
                            deleted = customer.deleted
                        },
                        Site = null, // No site data for customer-only search
                        Calloff = null // No calloff data for customer-only search
                    };

        var results = await query.ToListAsync();
        return new PagedResultDto<GetCustomerForViewDto>(results.Count, results);
    }
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchSites(string siteName)
    {
        if (string.IsNullOrEmpty(siteName))
        {
            throw new ArgumentException("siteName must have a valid value.");
        }

        // Step 1: Get customers with max status for filtered sites
        var customerStatusQuery = from site in _siteRepository.GetAll()
                                  where site.deleted == false &&
                                        (site.site_name.Contains(siteName) || site.site_address_5.Contains(siteName))
                                  group site by site.customerid into g
                                  select new
                                  {
                                      customerid = g.Key,
                                      max_status = g.Max(s => s.status)
                                  };

        var customerStatusResults = await customerStatusQuery.ToListAsync();

        // Step 2: Get site and customer details
        var siteQuery = from site in _siteRepository.GetAll()
                        join customer in _customerRepository.GetAll() on site.customerid equals customer.Id
                        where site.deleted == false &&
                              (site.site_name.Contains(siteName) || site.site_address_5.Contains(siteName))
                        let calloffData = (
                            from plotService in _plotServiceRepository.GetAll()
                            where plotService.siteid == site.Id
                            group plotService by plotService.siteid into g
                            select new
                            {
                                calloff_total = g.Count(p => p.deleted == false && p.plotid > 0),
                                calloff_scheduled = g.Count(p => p.status > 5 && p.deleted == false && p.plotid > 0)
                            }
                        ).FirstOrDefault()
                        orderby site.site_name
                        select new
                        {
                            Customer = customer,
                            Site = new SiteDto
                            {
                                siteId = site.Id,
                                site_name = site.site_name,
                                site_address_1 = site.site_address_1,
                                site_address_2 = site.site_address_2,
                                site_address_3 = site.site_address_3,
                                site_address_4 = site.site_address_4,
                                site_address_5 = site.site_address_5,
                                complete = site.complete,
                                deleted = site.deleted,
                                status = site.status,
                                createddate = site.createddate,
                                Complete_Overide = site.Complete_Overide
                            }
                        };

        var siteResults = await siteQuery.ToListAsync();

        // Step 3: Group by customerId and aggregate results
        var groupedResults = siteResults
            .GroupBy(result => result.Customer.Id)
            .Select(group => new GetCustomerForViewDto
            {
                Customer = new CustomerDto
                {
                    CustomerId = group.Key,
                    company = group.First().Customer.company,
                    address_1 = group.First().Customer.address_1,
                    address_2 = group.First().Customer.address_2,
                    address_3 = group.First().Customer.address_3,
                    address_4 = group.First().Customer.address_4,
                    address_5 = group.First().Customer.address_5,
                    notes = group.First().Customer.notes,
                    status = customerStatusResults
                        .Where(c => c.customerid == group.Key)
                        .Select(c => c.max_status)
                        .FirstOrDefault()
                },
                Site = group.Select(result => result.Site).FirstOrDefault(), // Example: Pick the first site for simplicity
                Calloff = null // No calloff data for this search
            })
            .OrderBy(dto => dto.Customer.company) // Order by customer name (company)
            .ToList();

        // Return the grouped and aggregated results as PagedResultDto
        return new PagedResultDto<GetCustomerForViewDto>(groupedResults.Count, groupedResults);
    }

    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCalloff(string callRef)
    {
        if (string.IsNullOrEmpty(callRef))
        {
            throw new ArgumentException("callRef must have a valid value.");
        }
        var calloffQuery = from calloff in _calloffRepository.GetAll()
                           where calloff.callref == 5000 && calloff.deleted == 0
                           select calloff.siteid;

        var siteIds = await calloffQuery.ToListAsync();

        if (!siteIds.Any())
        {
            return null;
        }

        var siteDetailsQuery = from site in _siteRepository.GetAll()
                               where site.deleted == false && siteIds.Contains(site.Id)
                               select new
                               {
                                   site.status,
                                   site.customerid
                               };

        var siteDetails = await siteDetailsQuery.FirstOrDefaultAsync();

        if (siteDetails == null)
        {
            // No matching site details found
            return null;
        }

        // Step 3: Get all data from vsite where customerId and siteId match and deleted = 0
        var vsiteQuery = from site in _siteRepository.GetAll()
                         join customer in _customerRepository.GetAll() on site.customerid equals customer.Id
                         where site.deleted == false &&
                               site.customerid == siteDetails.customerid &&
                               siteIds.Contains(site.Id)
                         orderby site.site_name
                         select new
                         {
                             Customer = customer,
                             Site = new SiteDto
                             {
                                 siteId = site.Id,
                                 site_name = site.site_name,
                                 site_address_1 = site.site_address_1,
                                 site_address_2 = site.site_address_2,
                                 site_address_3 = site.site_address_3,
                                 site_address_4 = site.site_address_4,
                                 site_address_5 = site.site_address_5,
                                 complete = site.complete,
                                 deleted = site.deleted,
                                 status = site.status,
                                 createddate = site.createddate,
                                 Complete_Overide = site.Complete_Overide
                             }
                         };

        var vsiteResults = await vsiteQuery.ToListAsync();

        var results = vsiteResults.Select(result => new GetCustomerForViewDto
        {
            Customer = new CustomerDto
            {
                CustomerId = result.Customer.Id,
                company = result.Customer.company,
                address_1 = result.Customer.address_1,
                address_2 = result.Customer.address_2,
                address_3 = result.Customer.address_3,
                address_4 = result.Customer.address_4,
                address_5 = result.Customer.address_5,
                notes = result.Customer.notes,
                status = siteDetails.status // Use the status from Step 2
            },
            Site = result.Site,
            Calloff = null // No additional calloff data needed
        }).ToList();
        return new PagedResultDto<GetCustomerForViewDto>(results.Count, results);
    }
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomerAndSite(string customerName, string siteName)
    {
        if (string.IsNullOrEmpty(customerName) && string.IsNullOrEmpty(siteName))
        {
            throw new ArgumentException("At least one of customerName or siteName must have a valid value.");
        }

        var query = from site in _siteRepository.GetAll()
                    join customer in _customerRepository.GetAll() on site.customerid equals customer.Id
                    where site.deleted == false &&
                          (string.IsNullOrEmpty(customerName) || customer.company.Contains(customerName)) &&
                          (string.IsNullOrEmpty(siteName) || site.site_name.Contains(siteName))
                    select new GetCustomerForViewDto
                    {
                        Customer = new CustomerDto
                        {
                            CustomerId = customer.Id,
                            company = customer.company,
                            address_1 = customer.address_1,
                            address_2 = customer.address_2,
                            address_3 = customer.address_3,
                            address_4 = customer.address_4,
                            address_5 = customer.address_5
                        },
                        Site = new SiteDto
                        {
                            siteId = site.Id,
                            site_name = site.site_name,
                            site_address_1 = site.site_address_1,
                            site_address_2 = site.site_address_2,
                            site_address_3 = site.site_address_3,
                            site_address_4 = site.site_address_4,
                            site_address_5 = site.site_address_5,
                            deleted = site.deleted,
                            status = site.status,
                            createddate = site.createddate
                        },
                        Calloff = null 
                    };

        var results = await query.ToListAsync();
        return new PagedResultDto<GetCustomerForViewDto>(results.Count, results);
    }
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomerAndCalloff(string customerName, string calloffRef)
    {
        if (string.IsNullOrEmpty(customerName) && string.IsNullOrEmpty(calloffRef))
        {
            throw new ArgumentException("At least one of customerName or calloffRef must have a valid value.");
        }

        var query = from calloff in _calloffRepository.GetAll()
                    join site in _siteRepository.GetAll() on calloff.siteid equals site.Id
                    join customer in _customerRepository.GetAll() on site.customerid equals customer.Id
                    where calloff.deleted == 0 &&
                          (string.IsNullOrEmpty(customerName) || customer.company.Contains(customerName)) &&
                          (string.IsNullOrEmpty(calloffRef) || calloff.callref.ToString().Contains(calloffRef))
                    select new GetCustomerForViewDto
                    {
                        Customer = new CustomerDto
                        {
                            CustomerId = customer.Id,
                            company = customer.company,
                            address_1 = customer.address_1,
                            address_2 = customer.address_2,
                            address_3 = customer.address_3,
                            address_4 = customer.address_4,
                            address_5 = customer.address_5
                        },
                        Site = new SiteDto
                        {
                            siteId = site.Id,
                            site_name = site.site_name,
                            site_address_1 = site.site_address_1,
                            site_address_2 = site.site_address_2,
                            site_address_3 = site.site_address_3,
                            site_address_4 = site.site_address_4,
                            site_address_5 = site.site_address_5,
                            deleted = site.deleted,
                            status = site.status,
                            createddate = site.createddate
                        },
                        Calloff = new CalloffDto
                        {
                            Id = calloff.Id,
                            callref = calloff.callref,
                            plot_description = calloff.plot_description,
                            status = calloff.status,
                            siteid = calloff.siteid,
                            deleted = calloff.deleted,
                            notes = calloff.notes
                        }
                    };

        var results = await query.ToListAsync();
        return new PagedResultDto<GetCustomerForViewDto>(results.Count, results);
    }
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchSiteAndCalloff(string siteName, string calloffRef)
    {
        if (string.IsNullOrEmpty(siteName) && string.IsNullOrEmpty(calloffRef))
        {
            throw new ArgumentException("At least one of siteName or calloffRef must have a valid value.");
        }

        var query = from calloff in _calloffRepository.GetAll()
                    join site in _siteRepository.GetAll() on calloff.siteid equals site.Id
                    where site.deleted == false && calloff.deleted == 0 &&
                          (string.IsNullOrEmpty(siteName) || site.site_name.Contains(siteName)) &&
                          (string.IsNullOrEmpty(calloffRef) || calloff.callref.ToString().Contains(calloffRef))
                    select new GetCustomerForViewDto
                    {
                        Customer = null, // No customer data needed
                        Site = new SiteDto
                        {
                            siteId = site.Id,
                            site_name = site.site_name,
                            site_address_1 = site.site_address_1,
                            site_address_2 = site.site_address_2,
                            site_address_3 = site.site_address_3,
                            site_address_4 = site.site_address_4,
                            site_address_5 = site.site_address_5,
                            deleted = site.deleted,
                            status = site.status,
                            createddate = site.createddate
                        },
                        Calloff = new CalloffDto
                        {
                            Id = calloff.Id,
                            callref = calloff.callref,
                            plot_description = calloff.plot_description,
                            status = calloff.status,
                            siteid = calloff.siteid,
                            deleted = calloff.deleted,
                            notes = calloff.notes
                        }
                    };

        var results = await query.ToListAsync();
        return new PagedResultDto<GetCustomerForViewDto>(results.Count, results);
    }
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomerSiteAndCalloff(string companyName, string siteName, string calloffRef)
    {
        if (string.IsNullOrEmpty(companyName) && string.IsNullOrEmpty(siteName) && string.IsNullOrEmpty(calloffRef))
        {
            throw new ArgumentException("At least one of companyName, siteName, or calloffRef must have a valid value.");
        }

        var query = from calloff in _calloffRepository.GetAll()
                    join site in _siteRepository.GetAll() on calloff.siteid equals site.Id
                    join customer in _customerRepository.GetAll() on site.customerid equals customer.Id
                    where site.deleted == false && calloff.deleted == 0 &&
                          (string.IsNullOrEmpty(companyName) || customer.company.Contains(companyName)) &&
                          (string.IsNullOrEmpty(siteName) || site.site_name.Contains(siteName)) &&
                          (string.IsNullOrEmpty(calloffRef) || calloff.callref.ToString().Contains(calloffRef))
                    select new GetCustomerForViewDto
                    {
                        Customer = new CustomerDto
                        {
                            CustomerId = customer.Id,
                            company = customer.company,
                            address_1 = customer.address_1,
                            address_2 = customer.address_2,
                            address_3 = customer.address_3,
                            address_4 = customer.address_4,
                            address_5 = customer.address_5
                        },
                        Site = new SiteDto
                        {
                            siteId = site.Id,
                            site_name = site.site_name,
                            site_address_1 = site.site_address_1,
                            site_address_2 = site.site_address_2,
                            site_address_3 = site.site_address_3,
                            site_address_4 = site.site_address_4,
                            site_address_5 = site.site_address_5,
                            deleted = site.deleted,
                            status = site.status,
                            createddate = site.createddate
                        },
                        Calloff = new CalloffDto
                        {
                            Id = calloff.Id,
                            callref = calloff.callref,
                            plot_description = calloff.plot_description,
                            status = calloff.status,
                            siteid = calloff.siteid,
                            deleted = calloff.deleted,
                            notes = calloff.notes
                        }
                    };

        var results = await query.ToListAsync();
        return new PagedResultDto<GetCustomerForViewDto>(results.Count, results);
    }


    public virtual async Task<GetCustomerForViewDto> GetCustomerForView(int id)
    {
        var customer = await _customerRepository.GetAsync(id);

        var output = new GetCustomerForViewDto
        {
            Customer = ObjectMapper.Map<CustomerDto>(customer),
        };

        return output;
    }

    [AbpAuthorize(AppPermissions.Pages_Customer_Edit)]
    public virtual async Task<GetCustomerForEditOutput> GetCustomerForEdit(EntityDto input)
    {
        var customer = await _customerRepository.FirstOrDefaultAsync(input.Id);

        var output = new GetCustomerForEditOutput
        {
            Customer = ObjectMapper.Map<CreateOrEditCustomerDto>(customer),
        };

        return output;
    }

    public virtual async Task CreateOrEdit(CreateOrEditCustomerDto input)
    {
        if (input.Id == null)
        {
            await Create(input);
        }
        else
        {
            await Update(input);
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Customer_Create)]
    protected virtual async Task Create(CreateOrEditCustomerDto input)
    {
        var customer = ObjectMapper.Map<Customer>(input);

        if (AbpSession.TenantId != null)
        {
            customer.TenantId = (int)AbpSession.TenantId;
        }

        await _customerRepository.InsertAsync(customer);
    }

    [AbpAuthorize(AppPermissions.Pages_Customer_Edit)]
    protected virtual async Task Update(CreateOrEditCustomerDto input)
    {
        var customer = await _customerRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, customer);
    }

    [AbpAuthorize(AppPermissions.Pages_Customer_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        var customer = await _customerRepository.FirstOrDefaultAsync((int)input.Id);
        customer.deleted = true;
        await _customerRepository.UpdateAsync(customer);
    }

    public virtual async Task<FileDto> GetCustomerToExcel(GetAllCustomerForExcelInput input)
    {
        var filteredCustomer = (await _customerRepository.GetAllReadonlyAsync())
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    false
                    || e.company.Contains(input.Filter)
                    || e.address_1.Contains(input.Filter)
                    || e.address_2.Contains(input.Filter)
                    || e.address_3.Contains(input.Filter)
                    || e.address_4.Contains(input.Filter)
                    || e.address_5.Contains(input.Filter)
                    || e.telephone.Contains(input.Filter)
                    || e.mobile.Contains(input.Filter)
                    || e.contact.Contains(input.Filter)
                    || e.email.Contains(input.Filter)
                    || e.notes.Contains(input.Filter)
                    || e.fax.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.companyFilter),
                e => e.company.Contains(input.companyFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_1Filter),
                e => e.address_1.Contains(input.address_1Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_2Filter),
                e => e.address_2.Contains(input.address_2Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_3Filter),
                e => e.address_3.Contains(input.address_3Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_4Filter),
                e => e.address_4.Contains(input.address_4Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_5Filter),
                e => e.address_5.Contains(input.address_5Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.telephoneFilter),
                e => e.telephone.Contains(input.telephoneFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.mobileFilter),
                e => e.mobile.Contains(input.mobileFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.contactFilter),
                e => e.contact.Contains(input.contactFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.emailFilter),
                e => e.email.Contains(input.emailFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.notesFilter),
                e => e.notes.Contains(input.notesFilter)
            )
            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.faxFilter),
                e => e.fax.Contains(input.faxFilter)
            )
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            );

        var query = (
            from o in filteredCustomer
            select new GetCustomerForViewDto()
            {
                Customer = new CustomerDto
                {
                    CustomerId = o.Id,
                    company = o.company,
                    address_1 = o.address_1,
                    address_2 = o.address_2,
                    address_3 = o.address_3,
                    address_4 = o.address_4,
                    address_5 = o.address_5,
                    telephone = o.telephone,
                    mobile = o.mobile,
                    contact = o.contact,
                    email = o.email,
                    notes = o.notes,
                    status = o.status,
                    fax = o.fax,
                    deleted = o.deleted,
                    //Id = o.Id,
                },
            }
        );

        var customerListDtos = await query.ToListAsync();

        return _customerExcelExporter.ExportToFile(customerListDtos, input.SelectedColumns);
    }

    public async Task<List<string>> GetCustomerExcelColumnsToExcel()
    {
        return await Task.FromResult(EntityExportHelper.GetEntityColumnNames<CustomerDto>());
    }

    public async Task<Customer> GetCustomerDetails(int customerId)
    {
        return await _customerRepository.FirstOrDefaultAsync(x => x.Id == customerId);
    }
}
