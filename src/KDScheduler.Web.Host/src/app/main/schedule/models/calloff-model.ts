import { DateTime } from '@node_modules/@types/luxon';

export interface CalloffModel {
  start_time: number;
  job_notes: string;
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
  created_by: string;
  service_description: string;
  index_staff_qty: number;
  next_available: boolean;
  address: string;
  postalCode: string;

  isGhost: boolean;
  ftc_status: number;
  ftc_staffid: number;
  ftc_duration: number;
  ftc_start_time: number;
  ftc_datescheduled: DateTime;
}

export class Appointment {
  am: boolean;
  id: number;
  text: string;
  notes: string;
  endDate: Date;
  status: number;
  typeId: number;
  callref: number;
  startDate: Date;
  duration: number;
  sitetext: string;
  ownerId: number[];
  note_count: number;
  requestedBy: string;
  description: string;
  ftcStatus: number;
  notesprice: number;
  createdBy: string;
  totalprice: number;
  job_notes: string = '';
  index_staff_qty: number;
  next_available: boolean;
  datescheduled: DateTime;
  hide_site_notes: boolean;
  hide_spec_notes: boolean;
  plot_description: string = '';
  start_time: number;
  colors: string;
  siteId: number;
  address: string;
  postalCode: string;

  isGhost: boolean;
  ftc_status!: number;
  ftc_staffid!: number;
  ftc_duration!: number;
  ftc_start_time!: number;
  ftc_datescheduled!: DateTime;
}

export class appointmentUpdateModel {
  date: Date;
  staffId: number;
  siteId: number;
  site: string;
  endDate: Date;
  typeId: number;
  startDate: Date;
  datescheduled: DateTime;
  callRef: number;
  jobNotes: string;
  noOfStaff: number;
  requestBy: string;
  otherJobs: string;
  otherPrice: number = 0;
  percentageOfDay: number;
  fitToCancellation: boolean;
  duration: number;
  title: string;
  hideSiteNotes: boolean;
  plots: string;
  hideSpecificationNotes: any;
  applicatorPrice: any;
  am: boolean;
  status: number;
  notes: string;
  start_time: number;
  colors: string;
}
