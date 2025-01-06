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
