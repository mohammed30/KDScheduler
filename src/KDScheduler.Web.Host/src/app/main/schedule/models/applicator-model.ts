export interface applicatorModel {
  id: number;
  firstname: string;
  lastname: string;
  fullname: string;
  status: number;
  mobile: string;
  email: string;
  position: string;
  username: string;
  password: string;
  title: string;
  admin: number;
  holidays: number;
  initials: string;
  started: string;
  ended: string;
  wage: number;
  wagetype: number;
  deleted: boolean;
  applicator: number;
  payrole_ref: string;
  holidays_ill: number;
  holidays_booked: number;
}

export class Resource {
  id: number;
  text: string;
  color: string;
  wagetype: number;
  applicatorId: number;
}

export class customerListModel {
  id: number = 0;
  text: string = '';
}
