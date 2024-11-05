export interface applicatorModel {
  id: number;
  firstname: string;
  lastname: string;
  fullname: string;
  status: number;
  mobile: string;
  email: string;
  payrole_ref: string;
  position: string;
  username: string;
  password: string;
  title: string;
  applicator: number;
  admin: number;
  holidays: number;
  holidays_booked: number;
  holidays_ill: number;
  initials: string;
  started: string;
  ended: string;
  wage: number;
  wagetype: number;
  deleted: boolean;
}


export class Resource {
  text: string;
  id: number;
}