using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Sites.Dtos
{

    public class SiteDto : EntityDto
    {
        public int siteId;

         //public int id { get; set; }

        public int customerid { get; set; }

        public string company { get; set; }

        public string site_name { get; set; }

        public string site_address_1 { get; set; }

        public string site_address_2 { get; set; }

        public string site_address_3 { get; set; }

        public string site_address_4 { get; set; }

        public string site_address_5 { get; set; }

        public int site_status { get; set; }

        public string purchase_order { get; set; }

        public string payment_terms { get; set; }

        public string notes_site { get; set; }

        public string notes_internal { get; set; }

        public int calloff_notice { get; set; }

        public bool deleted { get; set; }

        public DateTime date_start { get; set; }
        public string formateddate_start { get; set; }

        public DateTime date_complete { get; set; }
        public string formateddate_complete { get; set; }

        public int status { get; set; }

        public int complete { get; set; }

        public string createdby { get; set; }
        public string createdddateformated { get; set; }

        public DateTime createddate { get; set; }
        public string formatedcreateddat { get; set; }

        public bool disable_no { get; set; }

        public int validation1 { get; set; }

        public int validation2 { get; set; }

        public int validation3 { get; set; }

        public int validation4 { get; set; }

        public string notes_preplaster { get; set; }

        public string notes_ext_frames { get; set; }

        public string notes_int_frames { get; set; }

        public string notes_Sanitary { get; set; }

        public string notes_part_skiting { get; set; }

        public int qslimit { get; set; }

        public bool Complete_Overide { get; set; }
        // Added Fields for CallOff Data (from SQL Query)
        public int CalloffTotal { get; set; }
        public int CalloffScheduled { get; set; }
        public double Scheduled { get; set; }


    }
}