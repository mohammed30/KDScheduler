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
}

export class Appointment {
  id: number;
  text: string;
  notes: string;
  endDate: Date;
  status: number;
  startDate: Date;
  ownerId: number[];
  note_count: number;
  siteid: number;
  sitetext: string;
}
