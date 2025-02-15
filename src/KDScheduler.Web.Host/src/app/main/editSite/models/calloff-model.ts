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
  customerName:string;
  staff: string;
  plot_description: string;
  requested_by: string;
  duration: number;
  ftc_status: number;
  created_by: string;
  service_description: string;
  index_staff_qty: number;
  next_available: boolean;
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
  siteName: string;
}
export class plotserviceUpdateModel {
  id!: number;
  serviceID!: number;
  price!: number;
  houseID!: number;
  service_name!: string | undefined;
  priority!: number;
  plotid!: number;
  jobid!: number;
  status!: number;
  siteid!: number;
  deleted!: boolean;
  assignedid!: number;
  scheduled!: DateTime;
  completed!: DateTime;
  sell!: number;
  time!: number;
  calloffid_remove!: number;
  assigned!: string | undefined;
  callref!: number;
  inisitals!: string | undefined;
  permetre!: boolean;
  qty!: number;
  unit_cost!: number;
  qty_complete!: number;
  duplicated!: boolean;
}

export class plotUpdateModel {
id: number;
siteid: number;
plot_ref: string | undefined;
houseid: number;
plot_status: number;
customerid: number;
deleted: boolean;
house_name: string | undefined;
tmp: number;
}
export class plotModel {
  plotid: string;
  plotref:string;
  houseTypeid: number;
  houseType:string;
  siteId: string;
  site: string;
  IsEdit: boolean;
  selectedPlot:number;
  selectedHouse:number;
}
export class calloffUpdateModel {
  date: Date;
  staffId: number;
  staffNumber: string;
  siteId: string;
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
  index_staff_qty:number;
  requestedBy: string;
  sitetext: string;
  job_notes:string;
  next_available:string;
  customerName:string;
  address:string;
  Reason:string;
  plot_description:string;
  service_description:string;
  description:string;
  notesprice:number;
  totalValue: number;
  targetCellData: string;
  targetCellsData: string[];
}

export class RemindersUpdateModel {
  targetDate: Date;
  staffId: number;
  staffNumber: string;
  percentageOfDay: number;
  siteid: string;
  totalValue: number;
  callRef: number;
  noOfStaff: number;
  requestBy: string;
  remindEveryDay: boolean;
  plots: string;
  services: any;
  am: boolean;
  status: number;
  notes: string;
  start_time: number;
  colors: string;
  index_staff_qty:number;
  requestedBy: string;
  sitetext: string;
  reminderMessage:string;
  next_available:string;
}
