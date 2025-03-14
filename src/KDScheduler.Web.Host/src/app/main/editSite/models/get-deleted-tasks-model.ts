import { DateTime } from 'luxon';

export interface getDeletedTasksModel {
  callref: number;
  typeid: string;
  status: string;
  notes: string;
  createdBy: string;
  datescheduled: DateTime;
  siteText: string;
  deleted: string;
  datecomplete: DateTime;
  date_created: DateTime;
  siteid: number;
}

export interface PagedResult<T> {
  totalCount: number;
  data: T[];
}

export class DataSourceforGrid {
  key?: string;
  load?: (loadOptions: any) => Promise<any>;
  data: any[];
  totalCount: number;
  extraInfo?: string;

  constructor() {
    this.data = [];
    this.totalCount = 0;
  }
}
