import { Component, Injector, Input, OnDestroy, OnInit,ViewChild  } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { MeetingAppServiceProxy} from './meeting.service';
import { DxTextBoxComponent} from 'devextreme-angular';
import { appointmentUpdateModel } from '../schedule/models/calloff-model';
import { CallOffServiceProxy, CreateOrEditCalloffDto, GetCalloffForEditOutput } from '@shared/service-proxies/service-proxies';

@Component({
    templateUrl: './meeting.component.html',
    styleUrls: ['./meeting.component.css'], 
    providers: [ MeetingAppServiceProxy,CallOffServiceProxy ],
    animations: [appModuleAnimation()],
    selector: 'app-meeting-page'
})
export class MeetingPageComponent extends AppComponentBase implements OnInit{
  @ViewChild('SearchBoxCompany', { static: false }) txtSearchBoxCompany: DxTextBoxComponent;
 @Input() callOffData: appointmentUpdateModel = new appointmentUpdateModel();
   
 get startHour(): number {
  return this.callOffData.startDate ? this.callOffData.startDate.getHours() : 0;
}
set startHour(value: number) {
  if (!this.callOffData.startDate) {
    this.callOffData.startDate = new Date();
    this.callOffData.startDate.setHours(0, 0, 0, 0); // Ensure a valid date with time reset
  }
  this.callOffData.startDate.setHours(value);
  this.updateEndTime();
}

get startMinute(): number {
  return this.callOffData.startDate ? this.callOffData.startDate.getMinutes() : 0;
}
set startMinute(value: number) {
  if (!this.callOffData.startDate) {
    this.callOffData.startDate = new Date();
    this.callOffData.startDate.setHours(0, 0, 0, 0); // Ensure a valid date with time reset
  }
  this.callOffData.startDate.setMinutes(value);
  this.updateEndTime();
}

get endHour(): number {
  return this.callOffData.endDate ? this.callOffData.endDate.getHours() : 0;
}
set endHour(value: number) {
  if (!this.callOffData.endDate) {
    this.callOffData.endDate = new Date();
    this.callOffData.endDate.setHours(0, 0, 0, 0); // Ensure a valid date with time reset
  }
  this.callOffData.endDate.setHours(value);
}

get endMinute(): number {
  return this.callOffData.endDate ? this.callOffData.endDate.getMinutes() : 0;
}
set endMinute(value: number) {
  if (!this.callOffData.endDate) {
    this.callOffData.endDate = new Date();
    this.callOffData.endDate.setHours(0, 0, 0, 0); // Ensure a valid date with time reset
  }
  this.callOffData.endDate.setMinutes(value);
}


  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
   
  };

  saveButtonOptions = {
    icon: 'check',
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => {
      this.saveCallOff();
    },
  };

  callOffTypes = [
    { id: 8, text: 'Task' },
    { id: 6, text: '"MEETING' },
    { id: 7, text: 'COSMETIC REPAIRS' },
  ];
  GetCalloffForEditOutput:GetCalloffForEditOutput;
  CreateOrEditCalloffDto:CreateOrEditCalloffDto;
  constructor(
         injector: Injector,private _CallOffServiceProxy:CallOffServiceProxy
        
     ) {
         super(injector);
     }
  ngOnInit(): void {
   this.getcalloff()
  }
getcalloff() {
    
    
  //   this._CallOffServiceProxy.getCallOffForEdit(85221)
  //    .subscribe((result) => {
  //         this.GetCalloffForEditOutput = result;  
  //  console.log(result)

  //   this.CreateOrEditCalloffDto=result.calloff;
  //   this.callOffData.callRef= this.CreateOrEditCalloffDto.callref;
  //   this.callOffData.noOfStaff= 1;
  //   this.callOffData.site= this.CreateOrEditCalloffDto.sitetext;
  //   this.callOffData.requestBy= this.CreateOrEditCalloffDto.requested_by;
  //   this.callOffData.typeId= this.CreateOrEditCalloffDto.typeid;
  //   this.callOffData.jobNotes= this.CreateOrEditCalloffDto.job_notes;
  //   this.callOffData.percentageOfDay= this.CreateOrEditCalloffDto.duration;
  //   this.callOffData.date= new Date(this.CreateOrEditCalloffDto.date_created.toISODate());
  //   this.callOffData.startDate= new Date(this.CreateOrEditCalloffDto.datescheduled.toISODate());
  //   this.callOffData.endDate= new Date(this.CreateOrEditCalloffDto.datescheduled.toISODate());

  //   this.callOffData.otherJobs= this.CreateOrEditCalloffDto.notes;
  //   this.callOffData= new appointmentUpdateModel();
  //   this.callOffData.fitToCancellation= false;

  //  console.log(this.callOffData)
   

      // }
    // );
  }
  updateEndTime(): void {
    const durationInMinutes = (this.callOffData.percentageOfDay / 100) * 10 * 60;
    const endDate = new Date(this.callOffData.startDate);
    endDate.setMinutes(endDate.getMinutes() + durationInMinutes);
    this.callOffData.endDate = endDate;
  }

  saveCallOff() {
    // Save logic
    
  }
        
}



