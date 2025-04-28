export interface CallOff {
  site_name: any;
  id: string;
  title: string;
  status: string;
  amount: number;
  location?: {
    id: string;
    name: string;
    address: string;
  };
  plots: Plot[];
}

export interface Plot {
  id: string;
  number: string;
  status: string;
  tasks: number;
  site_name: string;
} 