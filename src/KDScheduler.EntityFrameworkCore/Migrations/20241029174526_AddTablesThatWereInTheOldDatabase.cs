using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KDScheduler.Migrations
{
    /// <inheritdoc />
    public partial class AddTablesThatWereInTheOldDatabase : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "audit",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    siteid = table.Column<int>(type: "int", nullable: false),
                    plotid = table.Column<int>(type: "int", nullable: false),
                    callref = table.Column<int>(type: "int", nullable: false),
                    calloffid = table.Column<int>(type: "int", nullable: false),
                    staffid = table.Column<int>(type: "int", nullable: false),
                    fullname = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    description = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    customerid = table.Column<int>(type: "int", nullable: false),
                    type = table.Column<int>(type: "int", nullable: false),
                    fulldescription = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: true),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "calloff",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    plot_description = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    staff = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    staffid = table.Column<int>(type: "int", nullable: false),
                    datescheduled = table.Column<DateTime>(type: "datetime2", nullable: false),
                    datecomplete = table.Column<DateTime>(type: "datetime2", nullable: false),
                    status = table.Column<int>(type: "int", nullable: false),
                    siteid = table.Column<int>(type: "int", nullable: false),
                    service_description = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    slot = table.Column<int>(type: "int", nullable: false),
                    datescheduledend = table.Column<DateTime>(type: "datetime2", nullable: false),
                    duration = table.Column<int>(type: "int", nullable: false),
                    start_time = table.Column<int>(type: "int", nullable: false),
                    sitetext = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    callref = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<int>(type: "int", nullable: false),
                    notes = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: true),
                    typeid = table.Column<int>(type: "int", nullable: false),
                    index_staff_qty = table.Column<int>(type: "int", nullable: false),
                    index_staff_number = table.Column<int>(type: "int", nullable: false),
                    index_days_qty = table.Column<int>(type: "int", nullable: false),
                    index_days_number = table.Column<int>(type: "int", nullable: false),
                    notesprice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    totalprice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    next_available = table.Column<bool>(type: "bit", nullable: false),
                    hide_site_notes = table.Column<bool>(type: "bit", nullable: false),
                    hide_spec_notes = table.Column<bool>(type: "bit", nullable: false),
                    reminder = table.Column<bool>(type: "bit", nullable: false),
                    Reminder_Notes = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: true),
                    Reminder_Repeat = table.Column<bool>(type: "bit", nullable: false),
                    date_created = table.Column<DateTime>(type: "datetime2", nullable: false),
                    requested_by = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    created_by = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    note_count = table.Column<int>(type: "int", nullable: false),
                    colours = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: true),
                    job_notes = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: true),
                    AM = table.Column<bool>(type: "bit", nullable: false),
                    ftc_staffid = table.Column<int>(type: "int", nullable: false),
                    ftc_duration = table.Column<int>(type: "int", nullable: false),
                    ftc_start_time = table.Column<int>(type: "int", nullable: false),
                    ftc_datescheduled = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ftc_status = table.Column<int>(type: "int", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "colours",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    colour = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    rgb = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    special = table.Column<bool>(type: "bit", nullable: false),
                    last_update = table.Column<string>(type: "nvarchar(8)", maxLength: 8, nullable: true),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "customer",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    company = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    address_1 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    address_2 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    address_3 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    address_4 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    address_5 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    telephone = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    mobile = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    contact = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    email = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    notes = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    status = table.Column<int>(type: "int", nullable: false),
                    fax = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "house",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    house_name = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    customerid = table.Column<int>(type: "int", nullable: false),
                    siteid = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "house_service",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    serviceID = table.Column<int>(type: "int", nullable: false),
                    price = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    houseID = table.Column<int>(type: "int", nullable: false),
                    service_name = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    priority = table.Column<int>(type: "int", nullable: false),
                    sell = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    time = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    permetre = table.Column<bool>(type: "bit", nullable: false),
                    qty = table.Column<int>(type: "int", nullable: false),
                    unit_cost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    unit_sell = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "job",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    date_due = table.Column<DateTime>(type: "datetime2", nullable: false),
                    date_entered = table.Column<DateTime>(type: "datetime2", nullable: false),
                    date_complete = table.Column<DateTime>(type: "datetime2", nullable: false),
                    booked_by = table.Column<int>(type: "int", nullable: false),
                    staff_nominated = table.Column<int>(type: "int", nullable: false),
                    staff_completed = table.Column<int>(type: "int", nullable: false),
                    status = table.Column<int>(type: "int", nullable: false),
                    @ref = table.Column<string>(name: "ref", type: "nvarchar(10)", maxLength: 10, nullable: false),
                    notes = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "maint_service",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    service_name = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    priority = table.Column<int>(type: "int", nullable: false),
                    include = table.Column<bool>(type: "bit", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    permetre = table.Column<bool>(type: "bit", nullable: false),
                    unit_cost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    unit_sell = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    exclude_no = table.Column<bool>(type: "bit", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "maint_sub_service",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    sub_service_Name = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Service_Name = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "plot",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    siteid = table.Column<int>(type: "int", nullable: false),
                    plot_ref = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    houseid = table.Column<int>(type: "int", nullable: false),
                    plot_status = table.Column<int>(type: "int", nullable: false),
                    customerid = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    house_name = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    tmp = table.Column<int>(type: "int", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "plot_colours",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    Service_name = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Sub_Service_Name = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Colour_ID = table.Column<int>(type: "int", nullable: false),
                    plotid = table.Column<int>(type: "int", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "plot_service",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    serviceID = table.Column<int>(type: "int", nullable: false),
                    price = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    houseID = table.Column<int>(type: "int", nullable: false),
                    service_name = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    priority = table.Column<int>(type: "int", nullable: false),
                    plotid = table.Column<int>(type: "int", nullable: false),
                    jobid = table.Column<int>(type: "int", nullable: false),
                    status = table.Column<int>(type: "int", nullable: false),
                    siteid = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    assignedid = table.Column<int>(type: "int", nullable: false),
                    scheduled = table.Column<DateTime>(type: "datetime2", nullable: false),
                    completed = table.Column<DateTime>(type: "datetime2", nullable: false),
                    sell = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    time = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    calloffid_remove = table.Column<int>(type: "int", nullable: false),
                    assigned = table.Column<string>(type: "nvarchar(90)", maxLength: 90, nullable: true),
                    callref = table.Column<int>(type: "int", nullable: false),
                    inisitals = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    permetre = table.Column<bool>(type: "bit", nullable: false),
                    qty = table.Column<int>(type: "int", nullable: false),
                    unit_cost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    qty_complete = table.Column<int>(type: "int", nullable: false),
                    duplicated = table.Column<bool>(type: "bit", nullable: false),
                    last_update = table.Column<string>(type: "nvarchar(8)", maxLength: 8, nullable: true),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "plot_service_deleted",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    ServiceID = table.Column<int>(type: "int", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    HouseId = table.Column<int>(type: "int", nullable: false),
                    ServiceName = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    priority = table.Column<int>(type: "int", nullable: false),
                    plotid = table.Column<int>(type: "int", nullable: false),
                    jobid = table.Column<int>(type: "int", nullable: false),
                    status = table.Column<int>(type: "int", nullable: false),
                    siteid = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    assignedid = table.Column<int>(type: "int", nullable: false),
                    Scheduled = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Completed = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Sell = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Time = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    calloffid_remove = table.Column<int>(type: "int", nullable: false),
                    assigned = table.Column<string>(type: "nvarchar(90)", maxLength: 90, nullable: true),
                    callref = table.Column<int>(type: "int", nullable: false),
                    Inisitals = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    Permetre = table.Column<bool>(type: "bit", nullable: false),
                    Qty = table.Column<int>(type: "int", nullable: false),
                    UnitCost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    QtyComplete = table.Column<int>(type: "int", nullable: false),
                    Duplicated = table.Column<bool>(type: "bit", nullable: false),
                    OrigId = table.Column<int>(type: "int", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "reminders",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    reference = table.Column<int>(type: "int", nullable: false),
                    date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    description = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    notes = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: true),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    ignore = table.Column<bool>(type: "bit", nullable: false),
                    remove = table.Column<bool>(type: "bit", nullable: false),
                    repeat = table.Column<bool>(type: "bit", nullable: false),
                    type = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "serial",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    keyname = table.Column<string>(type: "nvarchar(27)", maxLength: 27, nullable: false),
                    value = table.Column<int>(type: "int", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "site",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    customerid = table.Column<int>(type: "int", nullable: false),
                    company = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    site_name = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    site_address_1 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    site_address_2 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    site_address_3 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    site_address_4 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    site_address_5 = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    site_status = table.Column<int>(type: "int", nullable: false),
                    purchase_order = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    payment_terms = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    notes_site = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    notes_internal = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    calloff_notice = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    date_start = table.Column<DateTime>(type: "datetime2", nullable: false),
                    date_complete = table.Column<DateTime>(type: "datetime2", nullable: false),
                    status = table.Column<int>(type: "int", nullable: false),
                    complete = table.Column<int>(type: "int", nullable: false),
                    createdby = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    createddate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    disable_no = table.Column<bool>(type: "bit", nullable: false),
                    validation1 = table.Column<int>(type: "int", nullable: false),
                    validation2 = table.Column<int>(type: "int", nullable: false),
                    validation3 = table.Column<int>(type: "int", nullable: false),
                    validation4 = table.Column<int>(type: "int", nullable: false),
                    notes_preplaster = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    notes_ext_frames = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    notes_int_frames = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    notes_Sanitary = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    notes_part_skiting = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    qslimit = table.Column<int>(type: "int", nullable: false),
                    Complete_Overide = table.Column<bool>(type: "bit", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "site_Contact",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    siteID = table.Column<int>(type: "int", nullable: false),
                    FullName = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    position = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    fax = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    notes = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    telephone = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    email = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: true),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "site_notes",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    siteid = table.Column<int>(type: "int", nullable: false),
                    notes = table.Column<string>(type: "nvarchar(max)", maxLength: 1073741823, nullable: false),
                    staffid = table.Column<int>(type: "int", nullable: false),
                    date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    callref = table.Column<int>(type: "int", nullable: false),
                    important = table.Column<bool>(type: "bit", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "staff",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    firstname = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    lastname = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    fullname = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    status = table.Column<int>(type: "int", nullable: false),
                    mobile = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    email = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    payrole_ref = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    position = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    username = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    password = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    title = table.Column<string>(type: "nvarchar(5)", maxLength: 5, nullable: false),
                    applicator = table.Column<int>(type: "int", nullable: false),
                    admin = table.Column<int>(type: "int", nullable: false),
                    holidays = table.Column<int>(type: "int", nullable: false),
                    holidays_booked = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    holidays_ill = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    initials = table.Column<string>(type: "nvarchar(3)", maxLength: 3, nullable: true),
                    started = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ended = table.Column<DateTime>(type: "datetime2", nullable: false),
                    wage = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    wagetype = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "staff_bankholiday",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    fromdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    todate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    description = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "staff_holiday",
                columns: table => new
                {
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    staffid = table.Column<int>(type: "int", nullable: false),
                    fromdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    todate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    bankholidayid = table.Column<int>(type: "int", nullable: false),
                    type = table.Column<int>(type: "int", nullable: false),
                    deleted = table.Column<bool>(type: "bit", nullable: false),
                    period = table.Column<int>(type: "int", nullable: false),
                    Id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateIndex(
                name: "IX_audit_TenantId",
                table: "audit",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_calloff_TenantId",
                table: "calloff",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_colours_TenantId",
                table: "colours",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_customer_TenantId",
                table: "customer",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_house_TenantId",
                table: "house",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_house_service_TenantId",
                table: "house_service",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_job_TenantId",
                table: "job",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_maint_service_TenantId",
                table: "maint_service",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_maint_sub_service_TenantId",
                table: "maint_sub_service",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_plot_TenantId",
                table: "plot",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_plot_colours_TenantId",
                table: "plot_colours",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_plot_service_TenantId",
                table: "plot_service",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_plot_service_deleted_TenantId",
                table: "plot_service_deleted",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_reminders_TenantId",
                table: "reminders",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_serial_TenantId",
                table: "serial",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_site_TenantId",
                table: "site",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_site_Contact_TenantId",
                table: "site_Contact",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_site_notes_TenantId",
                table: "site_notes",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_staff_TenantId",
                table: "staff",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_staff_bankholiday_TenantId",
                table: "staff_bankholiday",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_staff_holiday_TenantId",
                table: "staff_holiday",
                column: "TenantId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "audit");

            migrationBuilder.DropTable(
                name: "calloff");

            migrationBuilder.DropTable(
                name: "colours");

            migrationBuilder.DropTable(
                name: "customer");

            migrationBuilder.DropTable(
                name: "house");

            migrationBuilder.DropTable(
                name: "house_service");

            migrationBuilder.DropTable(
                name: "job");

            migrationBuilder.DropTable(
                name: "maint_service");

            migrationBuilder.DropTable(
                name: "maint_sub_service");

            migrationBuilder.DropTable(
                name: "plot");

            migrationBuilder.DropTable(
                name: "plot_colours");

            migrationBuilder.DropTable(
                name: "plot_service");

            migrationBuilder.DropTable(
                name: "plot_service_deleted");

            migrationBuilder.DropTable(
                name: "reminders");

            migrationBuilder.DropTable(
                name: "serial");

            migrationBuilder.DropTable(
                name: "site");

            migrationBuilder.DropTable(
                name: "site_Contact");

            migrationBuilder.DropTable(
                name: "site_notes");

            migrationBuilder.DropTable(
                name: "staff");

            migrationBuilder.DropTable(
                name: "staff_bankholiday");

            migrationBuilder.DropTable(
                name: "staff_holiday");
        }
    }
}
