import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { VCalloffService } from './vcall-off-service-model';

export interface SelectedServiceDto {
  id: number;
  qty: number;
  doneQty: number;
  status: number;
}

export interface CompleteParams {
  newStatus: number;
  callRef: number;
  dateComplete: string | null;
  selectedServices: SelectedServiceDto[];
}

export class UpdateCallOffParameters {
  input: CalloffDto;
  snags: CalloffDto[];
  removedServices: number[];
  reminderDate: string | null;
  updatedServices: VCalloffService[];
}
