export interface CalloffModel {
  notesprice: number;
  hide_spec_notes: boolean;
  hide_site_notes: boolean;
  am: boolean;
  id: number;
  text: string;
  notes: string;
  status: number;
  staffid: number;
  endDate: string;
  colours: string;
  note_count: number;
  startDate: string;
  siteid: number;
  sitetext: string;
  totalprice: number;
  typeid: number;
  datescheduled: string;
  callref: number;
  siteName: string;
  staff: string;
  plot_description: string;
  requested_by: string;
  duration: number;
  ftc_status: number;
  created_by: string;
  service_description: string;
}

export class Appointment {
  am: boolean;
  id: number;
  text: string;
  notes: string;
  endDate: Date;
  status: number;
  siteid: number;
  typeId: number;
  callref: number;
  startDate: Date;
  duration: number;
  sitetext: string;
  ownerId: number[];
  note_count: number;
  requestedBy: string;
  description: string;
  borderColor: string;
  ftcStatus: number;
  notesprice: number;
  createdBy: string;
  totalprice: number;
  hide_site_notes: boolean;
  hide_spec_notes: boolean;
}

export class appointmentUpdateModel {
  date: Date;
  site: string;
  endDate: Date;
  typeId: number;
  startDate: Date;
  callRef: number;
  jobNotes: string;
  noOfStaff: number;
  requestBy: string;
  otherJobs: string;
  otherPrice: number = 0;
  percentageOfDay: number;
  fitToCancellation: boolean;
  duration: any;
  title: any;
  hideSiteNotes: any;
  plots: any;
  hideSpecificationNotes: any;
  applicatorPrice: any;
  am: boolean;
}
