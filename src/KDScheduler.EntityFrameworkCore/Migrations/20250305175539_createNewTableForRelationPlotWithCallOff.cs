using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KDScheduler.Migrations
{
    /// <inheritdoc />
    public partial class createNewTableForRelationPlotWithCallOff : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_staff_AbpUsers_UserId",
                table: "staff");

            migrationBuilder.DropIndex(
                name: "IX_staff_UserId",
                table: "staff");

            migrationBuilder.DropIndex(
                name: "IX_audit_TenantId",
                table: "audit");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "audit");

            migrationBuilder.RenameColumn(
                name: "Time",
                table: "plot_service_deleted",
                newName: "time");

            migrationBuilder.RenameColumn(
                name: "ServiceID",
                table: "plot_service_deleted",
                newName: "serviceID");

            migrationBuilder.RenameColumn(
                name: "Sell",
                table: "plot_service_deleted",
                newName: "sell");

            migrationBuilder.RenameColumn(
                name: "Scheduled",
                table: "plot_service_deleted",
                newName: "scheduled");

            migrationBuilder.RenameColumn(
                name: "Qty",
                table: "plot_service_deleted",
                newName: "qty");

            migrationBuilder.RenameColumn(
                name: "Price",
                table: "plot_service_deleted",
                newName: "price");

            migrationBuilder.RenameColumn(
                name: "Permetre",
                table: "plot_service_deleted",
                newName: "permetre");

            migrationBuilder.RenameColumn(
                name: "OrigId",
                table: "plot_service_deleted",
                newName: "origid");

            migrationBuilder.RenameColumn(
                name: "Inisitals",
                table: "plot_service_deleted",
                newName: "inisitals");

            migrationBuilder.RenameColumn(
                name: "HouseId",
                table: "plot_service_deleted",
                newName: "houseID");

            migrationBuilder.RenameColumn(
                name: "Duplicated",
                table: "plot_service_deleted",
                newName: "duplicated");

            migrationBuilder.RenameColumn(
                name: "Completed",
                table: "plot_service_deleted",
                newName: "completed");

            migrationBuilder.RenameColumn(
                name: "UnitCost",
                table: "plot_service_deleted",
                newName: "unit_cost");

            migrationBuilder.RenameColumn(
                name: "ServiceName",
                table: "plot_service_deleted",
                newName: "service_name");

            migrationBuilder.RenameColumn(
                name: "QtyComplete",
                table: "plot_service_deleted",
                newName: "qty_complete");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "calloff",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "audit",
                newName: "id");

            migrationBuilder.AlterColumn<long>(
                name: "UserId",
                table: "staff",
                type: "bigint",
                nullable: true,
                oldClrType: typeof(long),
                oldType: "bigint");

            migrationBuilder.AddColumn<DateTime>(
                name: "expire_date",
                table: "site_notes",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "site_name",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_5",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_4",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_3",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_2",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_1",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<string>(
                name: "purchase_order",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AlterColumn<string>(
                name: "payment_terms",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "notes_site",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldMaxLength: 1073741823);

            migrationBuilder.AlterColumn<string>(
                name: "notes_preplaster",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldMaxLength: 1073741823);

            migrationBuilder.AlterColumn<string>(
                name: "notes_part_skiting",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldMaxLength: 1073741823);

            migrationBuilder.AlterColumn<string>(
                name: "notes_internal",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldMaxLength: 1073741823);

            migrationBuilder.AlterColumn<string>(
                name: "notes_int_frames",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldMaxLength: 1073741823);

            migrationBuilder.AlterColumn<string>(
                name: "notes_ext_frames",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldMaxLength: 1073741823);

            migrationBuilder.AlterColumn<string>(
                name: "notes_Sanitary",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldMaxLength: 1073741823);

            migrationBuilder.AlterColumn<string>(
                name: "createdby",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(40)",
                oldMaxLength: 40);

            migrationBuilder.AlterColumn<string>(
                name: "company",
                table: "site",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<byte[]>(
                name: "last_update",
                table: "plot_service",
                type: "rowversion",
                maxLength: 8,
                rowVersion: true,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(8)",
                oldMaxLength: 8,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "plot_ref",
                table: "plot",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(10)",
                oldMaxLength: 10);

            migrationBuilder.AlterColumn<string>(
                name: "house_name",
                table: "plot",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AlterColumn<byte[]>(
                name: "last_update",
                table: "colours",
                type: "rowversion",
                maxLength: 8,
                rowVersion: true,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(8)",
                oldMaxLength: 8,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "staff",
                table: "calloff",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AlterColumn<string>(
                name: "sitetext",
                table: "calloff",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200);

            migrationBuilder.AlterColumn<string>(
                name: "service_description",
                table: "calloff",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "requested_by",
                table: "calloff",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(40)",
                oldMaxLength: 40);

            migrationBuilder.AlterColumn<string>(
                name: "created_by",
                table: "calloff",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(40)",
                oldMaxLength: 40);

            migrationBuilder.CreateTable(
                name: "calloff_report",
                columns: table => new
                {
                    house_name = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    plot_ref = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    id = table.Column<int>(type: "int", nullable: false),
                    staff = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    datescheduled = table.Column<DateTime>(type: "datetime2", nullable: true),
                    callref = table.Column<int>(type: "int", nullable: false),
                    status = table.Column<int>(type: "int", nullable: true),
                    qty = table.Column<int>(type: "int", nullable: true),
                    unit_cost = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    service_name = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    priority = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                });

            migrationBuilder.CreateTable(
                name: "CallOffPlots",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CallOffId = table.Column<int>(type: "int", nullable: false),
                    PlotId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CallOffPlots", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CallOffPlots_calloff_CallOffId",
                        column: x => x.CallOffId,
                        principalTable: "calloff",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CallOffPlots_plot_PlotId",
                        column: x => x.PlotId,
                        principalTable: "plot",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "CallOffSnags",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    TenantId = table.Column<int>(type: "int", nullable: false),
                    OriginalCallRef = table.Column<int>(type: "int", nullable: true),
                    SnagCallRef = table.Column<int>(type: "int", nullable: true),
                    OriginalCallOffId = table.Column<int>(type: "int", nullable: false),
                    SnagCallOffId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CallOffSnags", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CallOffSnags_calloff_OriginalCallOffId",
                        column: x => x.OriginalCallOffId,
                        principalTable: "calloff",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CallOffSnags_calloff_SnagCallOffId",
                        column: x => x.SnagCallOffId,
                        principalTable: "calloff",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "SnagPlots",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PlotId = table.Column<int>(type: "int", nullable: false),
                    CallOffAndSnagsId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SnagPlots", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SnagPlots_CallOffSnags_CallOffAndSnagsId",
                        column: x => x.CallOffAndSnagsId,
                        principalTable: "CallOffSnags",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_staff_UserId",
                table: "staff",
                column: "UserId",
                unique: true,
                filter: "[UserId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_CallOffPlots_CallOffId",
                table: "CallOffPlots",
                column: "CallOffId");

            migrationBuilder.CreateIndex(
                name: "IX_CallOffPlots_PlotId",
                table: "CallOffPlots",
                column: "PlotId");

            migrationBuilder.CreateIndex(
                name: "IX_CallOffSnags_OriginalCallOffId",
                table: "CallOffSnags",
                column: "OriginalCallOffId");

            migrationBuilder.CreateIndex(
                name: "IX_CallOffSnags_SnagCallOffId",
                table: "CallOffSnags",
                column: "SnagCallOffId");

            migrationBuilder.CreateIndex(
                name: "IX_SnagPlots_CallOffAndSnagsId",
                table: "SnagPlots",
                column: "CallOffAndSnagsId");

            migrationBuilder.AddForeignKey(
                name: "FK_staff_AbpUsers_UserId",
                table: "staff",
                column: "UserId",
                principalTable: "AbpUsers",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_staff_AbpUsers_UserId",
                table: "staff");

            migrationBuilder.DropTable(
                name: "calloff_report");

            migrationBuilder.DropTable(
                name: "CallOffPlots");

            migrationBuilder.DropTable(
                name: "SnagPlots");

            migrationBuilder.DropTable(
                name: "CallOffSnags");

            migrationBuilder.DropIndex(
                name: "IX_staff_UserId",
                table: "staff");

            migrationBuilder.DropColumn(
                name: "expire_date",
                table: "site_notes");

            migrationBuilder.RenameColumn(
                name: "time",
                table: "plot_service_deleted",
                newName: "Time");

            migrationBuilder.RenameColumn(
                name: "serviceID",
                table: "plot_service_deleted",
                newName: "ServiceID");

            migrationBuilder.RenameColumn(
                name: "sell",
                table: "plot_service_deleted",
                newName: "Sell");

            migrationBuilder.RenameColumn(
                name: "scheduled",
                table: "plot_service_deleted",
                newName: "Scheduled");

            migrationBuilder.RenameColumn(
                name: "qty",
                table: "plot_service_deleted",
                newName: "Qty");

            migrationBuilder.RenameColumn(
                name: "price",
                table: "plot_service_deleted",
                newName: "Price");

            migrationBuilder.RenameColumn(
                name: "permetre",
                table: "plot_service_deleted",
                newName: "Permetre");

            migrationBuilder.RenameColumn(
                name: "origid",
                table: "plot_service_deleted",
                newName: "OrigId");

            migrationBuilder.RenameColumn(
                name: "inisitals",
                table: "plot_service_deleted",
                newName: "Inisitals");

            migrationBuilder.RenameColumn(
                name: "houseID",
                table: "plot_service_deleted",
                newName: "HouseId");

            migrationBuilder.RenameColumn(
                name: "duplicated",
                table: "plot_service_deleted",
                newName: "Duplicated");

            migrationBuilder.RenameColumn(
                name: "completed",
                table: "plot_service_deleted",
                newName: "Completed");

            migrationBuilder.RenameColumn(
                name: "unit_cost",
                table: "plot_service_deleted",
                newName: "UnitCost");

            migrationBuilder.RenameColumn(
                name: "service_name",
                table: "plot_service_deleted",
                newName: "ServiceName");

            migrationBuilder.RenameColumn(
                name: "qty_complete",
                table: "plot_service_deleted",
                newName: "QtyComplete");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "calloff",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "audit",
                newName: "Id");

            migrationBuilder.AlterColumn<long>(
                name: "UserId",
                table: "staff",
                type: "bigint",
                nullable: false,
                defaultValue: 0L,
                oldClrType: typeof(long),
                oldType: "bigint",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "site_name",
                table: "site",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_5",
                table: "site",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_4",
                table: "site",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_3",
                table: "site",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_2",
                table: "site",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "site_address_1",
                table: "site",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "purchase_order",
                table: "site",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "payment_terms",
                table: "site",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "notes_site",
                table: "site",
                type: "nvarchar(max)",
                maxLength: 1073741823,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "notes_preplaster",
                table: "site",
                type: "nvarchar(max)",
                maxLength: 1073741823,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "notes_part_skiting",
                table: "site",
                type: "nvarchar(max)",
                maxLength: 1073741823,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "notes_internal",
                table: "site",
                type: "nvarchar(max)",
                maxLength: 1073741823,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "notes_int_frames",
                table: "site",
                type: "nvarchar(max)",
                maxLength: 1073741823,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "notes_ext_frames",
                table: "site",
                type: "nvarchar(max)",
                maxLength: 1073741823,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "notes_Sanitary",
                table: "site",
                type: "nvarchar(max)",
                maxLength: 1073741823,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "createdby",
                table: "site",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "company",
                table: "site",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "last_update",
                table: "plot_service",
                type: "nvarchar(8)",
                maxLength: 8,
                nullable: true,
                oldClrType: typeof(byte[]),
                oldType: "rowversion",
                oldMaxLength: 8,
                oldRowVersion: true,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "plot_ref",
                table: "plot",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "house_name",
                table: "plot",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "last_update",
                table: "colours",
                type: "nvarchar(8)",
                maxLength: 8,
                nullable: true,
                oldClrType: typeof(byte[]),
                oldType: "rowversion",
                oldMaxLength: 8,
                oldRowVersion: true,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "staff",
                table: "calloff",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "sitetext",
                table: "calloff",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "service_description",
                table: "calloff",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "requested_by",
                table: "calloff",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(40)",
                oldMaxLength: 40,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "created_by",
                table: "calloff",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(40)",
                oldMaxLength: 40,
                oldNullable: true);

            migrationBuilder.AddColumn<int>(
                name: "TenantId",
                table: "audit",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_staff_UserId",
                table: "staff",
                column: "UserId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_audit_TenantId",
                table: "audit",
                column: "TenantId");

            migrationBuilder.AddForeignKey(
                name: "FK_staff_AbpUsers_UserId",
                table: "staff",
                column: "UserId",
                principalTable: "AbpUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
