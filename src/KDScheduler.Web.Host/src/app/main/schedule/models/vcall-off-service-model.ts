import { DateTime } from 'luxon';

export interface VCalloffService {
  plotRef: string;
  serviceName: string;
  callRef: number;
  xxsel: number;
  status: number;
  id: number;
  qty: number;
  unitCost: number;
  price: number;
  xselStatus: number;
  scheduled: string | null;
  completed: string | null;
  assigned: string;
  qtyComplete: number;
  duplicated: boolean;
  plotId: number;
  houseId: number;
  lastUpdate: string;
  removed: boolean;
  done: number;
}
export interface PlotEditCalloffByIdResult {
  items: Array<{ plotService: VCalloffService }>;
  totalCount: number;
}
export interface OutStandingCallOffDto {
  id: number;
  callOffNo: number;
  type: string;
  customer: string;
  site: string;
  plots: string;
  service: string;
  date: string | null;
  status: number;
  typeId: number;
  dateScheduled: string;
  endDate: string;
  startTime: number;
  endTime: number;
  duration: number;
  staff: string;
  IndexStaffQty: number;
}
