import { customerListModel } from './applicator-model';
import { Appointment } from './calloff-model';

export interface CallOffService {
  plotId: number;
  plotRef: string | null;
  serviceName: string | null;
  callRef: number;
  deleted: boolean;
  status: number;
}

export interface SiteResult {
  company: string;
  site: string;
  site2: string;
}

export interface moreDetailCallOffPopupParamters {
  color: string;
  appointment: Appointment;
}
