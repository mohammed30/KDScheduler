export interface CalloffModel {
  id: number;
  text: string;
  status: number;
  staffid: number;
  endDate: string;
  colours: string;
  startDate: string;
}

export class Appointment {
  id: number;
  text: string;
  endDate: Date;
  status: number;
  startDate: Date;
  ownerId: number[];
}
