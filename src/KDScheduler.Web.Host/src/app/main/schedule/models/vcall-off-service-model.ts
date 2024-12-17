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
}
