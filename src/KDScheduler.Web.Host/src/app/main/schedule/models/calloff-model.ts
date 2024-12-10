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
}

export class appointmentUpdateModel {
  date: Date;
  site: string;
  callRef: number;
  jobNotes: string;
  otherJobs: string;
  requestBy: string;
  otherPrice: number = 0;
  noOfStaff: number;
  percentageOfDay: number;
  fitToCancellation: boolean;
}
