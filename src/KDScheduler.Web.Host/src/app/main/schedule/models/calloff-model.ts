export interface CalloffModel {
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
  createdBy: string;
}

export class appointmentUpdateModel {
  date: Date;
  site: string;
  typeId: number;
  callRef: number;
  jobNotes: string;
  otherJobs: string;
  requestBy: string;
  noOfStaff: number;
  startDate: Date;
  endDate: Date;
  otherPrice: number = 0;
  percentageOfDay: number;
  fitToCancellation: boolean;
}
