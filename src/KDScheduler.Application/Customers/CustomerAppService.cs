using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using KDScheduler.Authorization;
using KDScheduler.CallOffs;
using KDScheduler.CallOffs.Dtos;
using KDScheduler.Customers.Dtos;
using KDScheduler.Customers.Exporting;
using KDScheduler.Dto;
using KDScheduler.Exporting;
using KDScheduler.Houses;
using KDScheduler.Houses.Dtos;
using KDScheduler.Plots;
using KDScheduler.Site_Contacts.Dtos;
using KDScheduler.Sites;
using KDScheduler.Sites.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static System.Runtime.InteropServices.JavaScript.JSType;
using GetHouseForViewDto = KDScheduler.Customers.Dtos.GetHouseForViewDto;
//using GetSiteForViewDto = KDScheduler.Sites.Dtos.GetSiteForViewDto;

namespace KDScheduler.Customers;

[AbpAuthorize(AppPermissions.Pages_Customer)]
public class CustomerAppService : KDSchedulerAppServiceBase, ICustomerAppService
{
    private readonly IRepository<Customer> _customerRepository;
    private readonly IRepository<Site> _siteRepository;
    private readonly IRepository<CallOff> _calloffRepository;
    private readonly IRepository<House> _houseRepository;
    private readonly IRepository<Plot> _plotRepository;
    private readonly IRepository<Plot_services.Plot_service> _plotServiceRepository;
    private readonly IRepository<Site_Contacts.Site_Contact> _siteContactRepository;
    private readonly ICustomerExcelExporter _customerExcelExporter;

    public CustomerAppService(
        IRepository<Customer> customerRepository,
        IRepository<Site> siteRepository,
        IRepository<CallOff> calloffRepository,
        IRepository<House> houseRepository,
        IRepository<Plot> plotRepository,
        IRepository<Plot_services.Plot_service> plotServiceRepository,
        IRepository<Site_Contacts.Site_Contact> siteContactRepository,
    ICustomerExcelExporter customerExcelExporter
    )
    {
        _customerRepository = customerRepository;
        _siteRepository = siteRepository;
        _calloffRepository = calloffRepository;
        _houseRepository = houseRepository;
        _siteContactRepository = siteContactRepository;
        _plotRepository = plotRepository;
        _plotServiceRepository = plotServiceRepository; 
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
                    CustomerId=o.Id,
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
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> GetAllCustomers(bool AllFilter,
    bool ActiveCustomersFilter,
    bool InactiveCustomersFilter,
    bool CompleteSiteFilter )
    {
        var filteredCustomer = _customerRepository
        .GetAll().Where(x => x.deleted == false).OrderBy(x => x.company); ;
        var pagedAndFilteredCustomer = filteredCustomer;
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
                    CustomerId = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }

    public virtual async Task<PagedResultDto<Sites.Dtos.GetSiteForViewDto>> GetSiteDetails(string siteId)
    {
        siteId = "2078";
       int  inSiteId= Convert.ToInt32(siteId);
        //var filterdSite_Contact = _site_ContactRepository.GetAll().Where(s => s.siteID == inSiteId && s.deleted == false);
        var filteredSite = _siteRepository
        .GetAll().Where(x => x.deleted == false && x.Id == inSiteId).OrderBy(x => x.company); ;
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
                o.Complete_Overide  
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
                    site_name= o.site_name,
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
                    date_complete = o.date_complete,
                    status = o.status,
                    complete = o.complete,
                    createdby = o.createdby,
                    createddate =   o.createddate,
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
                    Complete_Overide = o.Complete_Overide
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<Sites.Dtos.GetSiteForViewDto>(totalCount, results);
    }

    public virtual async Task<PagedResultDto<GetSiteContactForViewDto>> GetSiteContact(string siteId)
    {
        siteId = "2078";
        int inSiteId = Convert.ToInt32(siteId);
        var filteredSiteContact = _siteContactRepository
        .GetAll().Where(x => x.siteID == inSiteId && x.deleted == false);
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
                o.deleted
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
                    //id = o.Id,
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
    public virtual async Task<PagedResultDto<GetHouseForViewDto>> GetHouseDetails(string siteId)
    {
        siteId = "2078";
        int inSiteId = Convert.ToInt32(siteId);
        var filteredHouse = _houseRepository
        .GetAll().Where(x => x.siteid == inSiteId && x.deleted == false);
        var pagedAndFilteredHouse = filteredHouse;
        var siteContact =
            from o in pagedAndFilteredHouse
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
                o.deleted
            };

        var totalCount = await filteredHouse.CountAsync();

        var dbList = await siteContact.ToListAsync();
        var results = new List<GetHouseForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetHouseForViewDto()
            {
                Site_Contact = new HouseDto
                {
                    //id = o.Id,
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

        return new PagedResultDto<GetHouseForViewDto>(totalCount, results);
    }
    [HttpGet]
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersByCompanyName(string companyName)
    {
        var query = from customer in _customerRepository.GetAll()
                    where customer.deleted == false && customer.company.Contains(companyName)
                    select new { Customer = customer };

        var totalCount = await query.CountAsync();
        var dbList = await query.ToListAsync();
        var results = dbList.Select(item => new GetCustomerForViewDto
        {
            Customer = new CustomerDto
            {
                CustomerId = item.Customer.Id,
                company = item.Customer.company,
                address_1 = item.Customer.address_1,
                // other properties
            }
        }).ToList();

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }
    [HttpGet]
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersBySiteName(string siteName)
    {
        var query = from customer in _customerRepository.GetAll()
                    join site in _siteRepository.GetAll() on customer.Id equals site.customerid
                    where customer.deleted == false && site.deleted == false && site.site_name.Contains(siteName)
                    select new { Customer = customer, Site = site };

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
            }
        }).ToList();

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }
    [HttpPost]
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersByCalloff(string calloff)
    {
        var query = from customer in _customerRepository.GetAll()
                    join site in _siteRepository.GetAll() on customer.Id equals site.customerid
                    join calloffItem in _calloffRepository.GetAll() on site.Id equals calloffItem.siteid
                    where customer.deleted == false && site.deleted == false && calloffItem.deleted == 1
                          && calloffItem.plot_description.Contains(calloff)
                    select new { Customer = customer, Site = site, Calloff = calloffItem };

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
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomers(
    string companyName,
    string siteName,
    string calloff
)
    {
        // Initial query to get all customers with their related sites and calloffs
        //var call = _calloffRepository.GetAll();
        //var _site = _siteRepository.GetAll();
        var query = from customer in _customerRepository.GetAll()
                    join site in _siteRepository.GetAll() on customer.Id equals site.customerid into siteGroup
                    from site in siteGroup.DefaultIfEmpty()
                    join calloffItem in _calloffRepository.GetAll() on site.Id equals calloffItem.siteid into calloffGroup
                    from calloffItem in calloffGroup.DefaultIfEmpty()
                    where customer.deleted == false // Filtering non-deleted customers
                       && (site == null || site.deleted == false) // Filtering non-deleted sites
                       && (calloffItem == null || calloffItem.deleted == 0) // Filtering non-deleted calloffs
                    select new
                    {
                        Customer = customer,
                        Site = site,
                        Calloff = calloffItem
                    };

        // Apply filtering based on the provided search parameters

        if (!string.IsNullOrEmpty(companyName))
        {
            query = query.Where(x => x.Customer.company.Contains(companyName));
        }

        if (!string.IsNullOrEmpty(siteName))
        {
            query = query.Where(x => x.Site != null && x.Site.site_name.Contains(siteName));
        }

        if (!string.IsNullOrEmpty(calloff))
        {
            query = query.Where(x => x.Calloff != null && x.Calloff.plot_description.Contains(calloff));
        }

        // Get the total count after applying filters
        var totalCount = await query.CountAsync();

        // Project the filtered data into the required DTO structure
        var dbList = await query.ToListAsync();
        var results = new List<GetCustomerForViewDto>();

        foreach (var item in dbList)
        {
            var res = new GetCustomerForViewDto
            {
                Customer = new CustomerDto
                {
                    CustomerId = item.Customer.Id,
                    company = item.Customer.company,
                    address_1 = item.Customer.address_1,
                    address_2 = item.Customer.address_2,
                    address_3 = item.Customer.address_3,
                    address_4 = item.Customer.address_4,
                    address_5 = item.Customer.address_5,
                    telephone = item.Customer.telephone,
                    mobile = item.Customer.mobile,
                    contact = item.Customer.contact,
                    email = item.Customer.email,
                    notes = item.Customer.notes,
                    status = item.Customer.status,
                    fax = item.Customer.fax,
                    deleted = item.Customer.deleted,
                },
                Site = item.Site != null ? new SiteDto
                {
                    siteId = item.Site.Id,
                    customerid = item.Site.customerid,
                    site_name = item.Site.site_name,
                    site_address_1 = item.Site.site_address_1,
                    site_address_2 = item.Site.site_address_2,
                    site_address_3 = item.Site.site_address_3,
                    site_address_4 = item.Site.site_address_4,
                    site_address_5 = item.Site.site_address_5,
                    site_status = item.Site.site_status,
                    purchase_order = item.Site.purchase_order,
                    payment_terms = item.Site.payment_terms,
                    notes_site = item.Site.notes_site,
                    notes_internal = item.Site.notes_internal,
                    calloff_notice = item.Site.calloff_notice,
                    deleted = item.Site.deleted,
                    date_start = item.Site.date_start,
                    date_complete = item.Site.date_complete,
                    status = item.Site.status,
                    complete = item.Site.complete,
                    createdby = item.Site.createdby,
                    createddate = item.Site.createddate,
                } : null,
                Calloff = item.Calloff != null ? new CalloffDto
                {
                    Id = item.Calloff.Id,
                    plot_description = item.Calloff.plot_description,
                    staff = item.Calloff.staff,
                    staffid = item.Calloff.staffid,
                    datescheduled = item.Calloff.datescheduled,
                    datecomplete = item.Calloff.datecomplete,
                    status = item.Calloff.status,
                    siteid = item.Calloff.siteid,
                    service_description = item.Calloff.service_description,
                    slot = item.Calloff.slot,
                    datescheduledend = item.Calloff.datescheduledend,
                    duration = item.Calloff.duration,
                    start_time = item.Calloff.start_time,
                    sitetext = item.Calloff.sitetext,
                    callref = item.Calloff.callref,
                    deleted = item.Calloff.deleted,
                    notes = item.Calloff.notes,
                    typeid = item.Calloff.typeid,
                    index_staff_qty = item.Calloff.index_staff_qty,
                    index_staff_number = item.Calloff.index_staff_number,
                    index_days_qty = item.Calloff.index_days_qty,
                    index_days_number = item.Calloff.index_days_number,
                    notesprice = item.Calloff.notesprice,
                    totalprice = item.Calloff.totalprice,
                    next_available = item.Calloff.next_available,
                    hide_site_notes = item.Calloff.hide_site_notes,
                    hide_spec_notes = item.Calloff.hide_spec_notes,
                    reminder = item.Calloff.reminder,
                    Reminder_Notes = item.Calloff.Reminder_Notes,
                    Reminder_Repeat = item.Calloff.Reminder_Repeat,
                    date_created = item.Calloff.date_created,
                    requested_by = item.Calloff.requested_by,
                    created_by = item.Calloff.created_by,
                    note_count = item.Calloff.note_count,
                    colours = item.Calloff.colours,
                    job_notes = item.Calloff.job_notes,
                    AM = item.Calloff.AM,
                    ftc_staffid = item.Calloff.ftc_staffid,
                    ftc_duration = item.Calloff.ftc_duration,
                    ftc_start_time = item.Calloff.ftc_start_time,
                    ftc_datescheduled = item.Calloff.ftc_datescheduled,
                    ftc_status = item.Calloff.ftc_status,
                } : null
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }

    //    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> GetCustomersFilterd(
    //  GetAllCustomerInput input
    //)
    //    {
    //        var filteredCustomer = _customerRepository
    //            .GetAll()
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.Filter),
    //                e =>
    //                    false
    //                    || e.company.Contains(input.Filter)
    //                    || e.address_1.Contains(input.Filter)
    //                    || e.address_2.Contains(input.Filter)
    //                    || e.address_3.Contains(input.Filter)
    //                    || e.address_4.Contains(input.Filter)
    //                    || e.address_5.Contains(input.Filter)
    //                    || e.telephone.Contains(input.Filter)
    //                    || e.mobile.Contains(input.Filter)
    //                    || e.contact.Contains(input.Filter)
    //                    || e.email.Contains(input.Filter)
    //                    || e.notes.Contains(input.Filter)
    //                    || e.fax.Contains(input.Filter)
    //            )
    //            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
    //            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.companyFilter),
    //                e => e.company.Contains(input.companyFilter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.address_1Filter),
    //                e => e.address_1.Contains(input.address_1Filter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.address_2Filter),
    //                e => e.address_2.Contains(input.address_2Filter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.address_3Filter),
    //                e => e.address_3.Contains(input.address_3Filter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.address_4Filter),
    //                e => e.address_4.Contains(input.address_4Filter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.address_5Filter),
    //                e => e.address_5.Contains(input.address_5Filter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.telephoneFilter),
    //                e => e.telephone.Contains(input.telephoneFilter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.mobileFilter),
    //                e => e.mobile.Contains(input.mobileFilter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.contactFilter),
    //                e => e.contact.Contains(input.contactFilter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.emailFilter),
    //                e => e.email.Contains(input.emailFilter)
    //            )
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.notesFilter),
    //                e => e.notes.Contains(input.notesFilter)
    //            )
    //            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
    //            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
    //            .WhereIf(
    //                !string.IsNullOrWhiteSpace(input.faxFilter),
    //                e => e.fax.Contains(input.faxFilter)
    //            )
    //            .WhereIf(
    //                input.deletedFilter.HasValue && input.deletedFilter > -1,
    //                e =>
    //                    (input.deletedFilter == 1 && e.deleted)
    //                    || (input.deletedFilter == 0 && !e.deleted)
    //            );

    //        var pagedAndFilteredCustomer = filteredCustomer
    //            .OrderBy(input.Sorting ?? "id asc")
    //            .PageBy(input);

    //        var customer =
    //            from o in pagedAndFilteredCustomer
    //            select new
    //            {
    //                o.Id,
    //                o.company,
    //                o.address_1,
    //                o.address_2,
    //                o.address_3,
    //                o.address_4,
    //                o.address_5,
    //                o.telephone,
    //                o.mobile,
    //                o.contact,
    //                o.email,
    //                o.notes,
    //                o.status,
    //                o.fax,
    //                o.deleted,
    //            };

    //        var totalCount = await filteredCustomer.CountAsync();

    //        var dbList = await customer.ToListAsync();
    //        var results = new List<GetCustomerForViewDto>();

    //        foreach (var o in dbList)
    //        {
    //            var res = new GetCustomerForViewDto()
    //            {
    //                Customer = new CustomerDto
    //                {
    //                    id = o.Id,
    //                    company = o.company,
    //                    address_1 = o.address_1,
    //                    address_2 = o.address_2,
    //                    address_3 = o.address_3,
    //                    address_4 = o.address_4,
    //                    address_5 = o.address_5,
    //                    telephone = o.telephone,
    //                    mobile = o.mobile,
    //                    contact = o.contact,
    //                    email = o.email,
    //                    notes = o.notes,
    //                    status = o.status,
    //                    fax = o.fax,
    //                    deleted = o.deleted,
    //                    Id = o.Id,
    //                },
    //            };

    //            results.Add(res);
    //        }

    //        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    //    }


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
        await _customerRepository.DeleteAsync(input.Id);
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
}
