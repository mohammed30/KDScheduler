export interface CalloffModel {
  id: number;
  startDate: string;
  endDate: string;
  plot_description: string;
  staff: string;
  staffid: number;
  datescheduled: string;
  datecomplete: string;
  status: number;
  siteid: number;
  service_description: string;
  slot: number;
  datescheduledend: string;
  duration: number;
  start_time: number;
  sitetext: string;
  callref: number;
  deleted: number;
  notes: string;
  typeid: number;
  index_staff_qty: number;
  index_staff_number: number;
  index_days_qty: number;
  index_days_number: number;
  notesprice: number;
  totalprice: number;
  next_available: boolean;
  hide_site_notes: boolean;
  hide_spec_notes: boolean;
  reminder: boolean;
  reminder_Notes: string;
  reminder_Repeat: boolean;
  date_created: string;
  requested_by: string;
  created_by: string;
  note_count: number;
  colours: string;
  job_notes: string;
  aM: boolean;
  ftc_staffid: number;
  ftc_duration: number;
  ftc_start_time: number;
  ftc_datescheduled: string;
  ftc_status: number;
}

export class Appointment {
  id: number;
  text: string;
  ownerId: number[];
  startDate: Date;
  endDate: Date;
  status: number;
}
