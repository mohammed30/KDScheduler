export interface VCalloffServiceDeleted {
  plotRef: string;
  serviceName: string;
  callRef: number;
  xxSel: number;
  status: number;
  id: number;
  qty: number;
  unitCost: number;
  price: number;
  xSelStatus: number;
  scheduled: string | null;
  completed: string | null;
  assigned: string;
  qtyComplete: number;
  duplicated: boolean;
  plotId: number;
}
