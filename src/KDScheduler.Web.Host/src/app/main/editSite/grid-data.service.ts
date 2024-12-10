import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface GridData {
  plotNumber: number;
  houseType: string;
  ppFrames: string;
  ppFormers: string;
  externalFrames: string;
  internalFrames: string;
  sanitary: string;
  partLSkirtings: string;
  doorCanopies: string;
  fireline: string;
  garageDoorDet: string;
  garageDoorInt: string;
  lowLevelSoffits: string;
  roofLights: string;
  servicePenetrations: string;
  servicePenPPStage: string;
}

@Injectable({
  providedIn: 'root',
})
export class GridDataService2 {
  private staticData: GridData[] = [
    { plotNumber: 1, houseType: 'Lathbury', ppFrames: '£16.60', ppFormers: '£13.40', externalFrames: '£30.71', internalFrames: '20/10', sanitary: '£22.05', partLSkirtings: '£25.20', doorCanopies: '£2.96', fireline: '', garageDoorDet: '£2.00', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£3.70', servicePenPPStage: '£1.85' },
    { plotNumber: 2, houseType: 'Finsbury', ppFrames: '£13.40', ppFormers: '£10.80', externalFrames: '£24.93', internalFrames: '23/10', sanitary: '£22.05', partLSkirtings: '£21.60', doorCanopies: '', fireline: '', garageDoorDet: '£2.00', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£3.70', servicePenPPStage: '£1.85' },
    { plotNumber: 3, houseType: 'Lorton', ppFrames: '£10.40', ppFormers: '£10.80', externalFrames: '£24.93', internalFrames: '23/10', sanitary: '£20.22', partLSkirtings: '£21.60', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '', servicePenPPStage: '' },
    { plotNumber: 4, houseType: 'Kintbury', ppFrames: '£16.42', ppFormers: '04/12', externalFrames: '46/24', internalFrames: '04/12', sanitary: '£30.00', partLSkirtings: '£28.00', doorCanopies: '07/11', fireline: '', garageDoorDet: '', garageDoorInt: '09/11', lowLevelSoffits: '10/12', roofLights: '11/03', servicePenetrations: '£4.50', servicePenPPStage: '£2.10' },
    { plotNumber: 5, houseType: 'Ramsbury', ppFrames: '£50.68', ppFormers: '29/10', externalFrames: '49/02', internalFrames: '29/10', sanitary: '£55.60', partLSkirtings: '£50.20', doorCanopies: '10/11', fireline: '12/11', garageDoorDet: '', garageDoorInt: '15/11', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£5.00', servicePenPPStage: '£2.50' },
    { plotNumber: 6, houseType: 'Easton', ppFrames: '£47.23', ppFormers: '07/08', externalFrames: '47/23', internalFrames: '07/08', sanitary: '£40.00', partLSkirtings: '£38.00', doorCanopies: '', fireline: '', garageDoorDet: '£2.22', garageDoorInt: '', lowLevelSoffits: '', roofLights: '14/10', servicePenetrations: '£3.70', servicePenPPStage: '£1.85' },
    { plotNumber: 7, houseType: 'Bampton', ppFrames: '£47.29', ppFormers: '14/12', externalFrames: '47/29', internalFrames: '14/12', sanitary: '£45.00', partLSkirtings: '£40.00', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£4.00', servicePenPPStage: '£2.00' },
    { plotNumber: 8, houseType: 'Amersham', ppFrames: '£51.92', ppFormers: '25/09', externalFrames: '51/92', internalFrames: '25/09', sanitary: '£60.00', partLSkirtings: '£55.00', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£5.00', servicePenPPStage: '£2.50' },
    { plotNumber: 9, houseType: 'Kintbury', ppFrames: '£57.12', ppFormers: '10/10', externalFrames: '57/12', internalFrames: '10/10', sanitary: '£70.00', partLSkirtings: '£65.00', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£6.00', servicePenPPStage: '£3.00' },
    { plotNumber: 10, houseType: 'Finsbury', ppFrames: '£60.68', ppFormers: '30/12', externalFrames: '60/68', internalFrames: '30/12', sanitary: '£75.00', partLSkirtings: '£70.00', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£6.50', servicePenPPStage: '£3.25' },
    { plotNumber: 11, houseType: 'Lathbury', ppFrames: '£18.60', ppFormers: '£14.40', externalFrames: '£31.71', internalFrames: '21/10', sanitary: '£23.05', partLSkirtings: '£26.20', doorCanopies: '£3.06', fireline: '', garageDoorDet: '£2.20', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£3.80', servicePenPPStage: '£1.95' },
    { plotNumber: 12, houseType: 'Finsbury', ppFrames: '£14.50', ppFormers: '£11.90', externalFrames: '£25.93', internalFrames: '24/10', sanitary: '£23.15', partLSkirtings: '£22.70', doorCanopies: '', fireline: '', garageDoorDet: '£2.10', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£3.75', servicePenPPStage: '£1.90' },
    { plotNumber: 13, houseType: 'Lorton', ppFrames: '£11.50', ppFormers: '£11.90', externalFrames: '£25.93', internalFrames: '24/10', sanitary: '£21.22', partLSkirtings: '£22.80', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '', servicePenPPStage: '' },
    { plotNumber: 14, houseType: 'Kintbury', ppFrames: '£17.42', ppFormers: '05/12', externalFrames: '47/24', internalFrames: '05/12', sanitary: '£31.00', partLSkirtings: '£29.00', doorCanopies: '08/11', fireline: '', garageDoorDet: '', garageDoorInt: '10/11', lowLevelSoffits: '11/12', roofLights: '12/03', servicePenetrations: '£4.70', servicePenPPStage: '£2.20' },
    { plotNumber: 15, houseType: 'Ramsbury', ppFrames: '£51.68', ppFormers: '30/10', externalFrames: '50/02', internalFrames: '30/10', sanitary: '£56.60', partLSkirtings: '£51.20', doorCanopies: '11/11', fireline: '13/11', garageDoorDet: '', garageDoorInt: '16/11', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£5.10', servicePenPPStage: '£2.60' },
    { plotNumber: 16, houseType: 'Easton', ppFrames: '£48.23', ppFormers: '08/08', externalFrames: '48/23', internalFrames: '08/08', sanitary: '£41.00', partLSkirtings: '£39.00', doorCanopies: '', fireline: '', garageDoorDet: '£2.32', garageDoorInt: '', lowLevelSoffits: '', roofLights: '15/10', servicePenetrations: '£3.80', servicePenPPStage: '£1.90' },
    { plotNumber: 17, houseType: 'Bampton', ppFrames: '£48.29', ppFormers: '15/12', externalFrames: '48/29', internalFrames: '15/12', sanitary: '£46.00', partLSkirtings: '£41.00', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£4.10', servicePenPPStage: '£2.10' },
    { plotNumber: 18, houseType: 'Amersham', ppFrames: '£52.92', ppFormers: '26/09', externalFrames: '52/92', internalFrames: '26/09', sanitary: '£61.00', partLSkirtings: '£56.00', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£5.10', servicePenPPStage: '£2.60' },
    { plotNumber: 19, houseType: 'Kintbury', ppFrames: '£58.12', ppFormers: '11/10', externalFrames: '58/12', internalFrames: '11/10', sanitary: '£71.00', partLSkirtings: '£66.00', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£6.10', servicePenPPStage: '£3.10' },
    { plotNumber: 20, houseType: 'Finsbury', ppFrames: '£61.68', ppFormers: '31/12', externalFrames: '61/68', internalFrames: '31/12', sanitary: '£76.00', partLSkirtings: '£71.00', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£6.60', servicePenPPStage: '£3.30' },
    { plotNumber: 21, houseType: 'Lathbury', ppFrames: '£19.60', ppFormers: '£15.40', externalFrames: '£32.71', internalFrames: '22/10', sanitary: '£24.05', partLSkirtings: '£27.20', doorCanopies: '£3.16', fireline: '', garageDoorDet: '£2.30', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£3.90', servicePenPPStage: '£2.05' },
    { plotNumber: 22, houseType: 'Finsbury', ppFrames: '£15.50', ppFormers: '£12.90', externalFrames: '£26.93', internalFrames: '25/10', sanitary: '£24.15', partLSkirtings: '£23.70', doorCanopies: '', fireline: '', garageDoorDet: '£2.20', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£3.85', servicePenPPStage: '£2.00' },
    { plotNumber: 23, houseType: 'Lorton', ppFrames: '£12.50', ppFormers: '£12.90', externalFrames: '£26.93', internalFrames: '25/10', sanitary: '£22.22', partLSkirtings: '£23.80', doorCanopies: '', fireline: '', garageDoorDet: '', garageDoorInt: '', lowLevelSoffits: '', roofLights: '', servicePenetrations: '', servicePenPPStage: '' },
    { plotNumber: 24, houseType: 'Kintbury', ppFrames: '£18.42', ppFormers: '06/12', externalFrames: '48/24', internalFrames: '06/12', sanitary: '£32.00', partLSkirtings: '£30.00', doorCanopies: '09/11', fireline: '', garageDoorDet: '', garageDoorInt: '11/11', lowLevelSoffits: '12/12', roofLights: '13/03', servicePenetrations: '£4.80', servicePenPPStage: '£2.30' },
    { plotNumber: 25, houseType: 'Ramsbury', ppFrames: '£52.68', ppFormers: '31/10', externalFrames: '51/02', internalFrames: '31/10', sanitary: '£57.60', partLSkirtings: '£52.20', doorCanopies: '12/11', fireline: '14/11', garageDoorDet: '', garageDoorInt: '17/11', lowLevelSoffits: '', roofLights: '', servicePenetrations: '£5.20', servicePenPPStage: '£2.70' },
  
  ];

  constructor() {}

  getGridData(): Observable<GridData[]> {
    return of(this.staticData);
  }
}
