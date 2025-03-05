export interface tasksModel {
  id: number;
  plotDescription: string;
  staff: string;
  staffId: number;
  dateScheduled: string;
  dateComplete: string;
  status: number;
  siteId: number;
  serviceDescription: string;
  slot: number;
  company: string;
  siteName: string;
  duration: number;
  siteText: string;
  callRef: number;
  deleted: number;
  typeId: number;
  indexStaffQty: number;
  indexStaffNumber: number;
  siteAddress1: string;
  siteAddress2: string;
  siteAddress3: string;
  siteAddress4: string;
  siteAddress5: string;
  notesSite: string;
  notesInternal: string;
  notes: string;
  notesPrice: number;
  totalPrice: number;
  startTime: number;
  nextAvailable: boolean;
  hideSiteNotes: boolean;
  hideSpecNotes: boolean;
  disableNo: boolean;
  requestedBy: string;
  createdBy: string;
  jobNotes: string;
  notesPartSkiting: string;
  notesSanitary: string;
  notesIntFrames: string;
  notesExtFrames: string;
  notesPreplaster: string;
  customerId: number;
  aM: boolean;
  callDesc: string;
  endDate: string;

  isCancellation: boolean;
}

export class Task {
  id: number;
  text: string;
  callRef: number;
}

export interface AccordionDataUpdate {
  filterOutStandingTasks: Task[];
  filterCancellationTasks: Task[];
}
