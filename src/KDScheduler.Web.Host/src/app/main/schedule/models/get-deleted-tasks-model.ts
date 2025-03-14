import { DateTime } from 'luxon';

// export interface getDeletedTasksModel {
//   callref: number;
//   typeid: string;
//   status: string;
//   notes: string;
//   createdBy: string;
//   datescheduled: DateTime;
//   siteText: string;
//   deleted: string;
//   datecomplete: DateTime;
//   date_created: DateTime;
//   siteId: number;
// }

// export interface PagedResult<T> {
//   totalCount: number;
//   data: T[];
// }

// export class DataSourceforGrid {
//   key: string;
//   load: (loadOptions: getDeletedTasksModel) => Promise<getDeletedTasksModel>;
// }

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
  siteId: number;
}

export interface PagedResult<T> {
  totalCount: number;
  data: T[];
}

export class DataSourceforGrid {
  key: string;
  totalCount: number = 0; 
  data: getDeletedTasksModel[] = []; 

  constructor(data?: getDeletedTasksModel[], totalCount?: number) {
    if (data) {
      this.data = data;
      this.totalCount = totalCount || data.length;
    }
  }

  load = async (loadOptions: any): Promise<PagedResult<getDeletedTasksModel>> => {
    return {
      totalCount: this.totalCount,
      data: this.data, 
    };
  };

  getLength(): number {
    return this.data.length;
  }
}
