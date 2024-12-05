import { DateTime } from "luxon";

export interface getDeletedTasksModel {
  callref: number;
  typeid: string;
  status: string;
  notes: string;
  createdBy: string;
  datescheduled: DateTime;
}
