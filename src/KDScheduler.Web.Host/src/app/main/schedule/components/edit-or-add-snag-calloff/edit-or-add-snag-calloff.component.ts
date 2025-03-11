import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { catchError, forkJoin, of, take } from 'rxjs';
import { CallOffType } from '../../Enums/call-off-type';
import { Appointment } from '../../models/calloff-model';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';
import { SchedulerMapperService } from '../../services/scheduler-mapper.service';
import { CalloffDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-edit-or-add-snag-calloff',
  templateUrl: './edit-or-add-snag-calloff.component.html',
  styleUrls: ['./edit-or-add-snag-calloff.component.css'],
})
export class EditOrAddSnagCalloffComponent implements OnInit {
  @Input() isPopupVisible: boolean;
  @Input() addNewSnag: boolean;
  @Input() callOffData: Appointment;

  @Output() onClose = new EventEmitter<{ appointment: Appointment; cancel: boolean }>();

  isSaving: boolean = false;
  isAllDataLoaded: boolean = false;

  originalDuration: number;
  selectedPlots: string[] = [];
  plotsList: string[] = [];
  originalCallOffId: number;
  originalCallOffs: CalloffDto[] = [];

  callOffTypes = [
    { id: CallOffType.Snag, text: 'Snag' },
    { id: CallOffType.Extra, text: 'Extras' },
    { id: CallOffType.SnagExtra, text: 'Snag + Extra' },
  ];
  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(true),
  };

  saveButtonOptions = {
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => this.save(),
    icon: () => (this.isSaving ? 'spinner' : 'check'),
  };
  constructor(
    private _schedulerQuery: schedulerQueryService,
    private _schedulerMapper: SchedulerMapperService,
    private _schedulerCommand: schedulerCommandService,
    private _schedulerUtilities: SchedulerUtilitiesService,
  ) {}
  ngOnInit(): void {
    this.initializeData();
  }

  private initializeData(): void {
    if (this.callOffData.plot_description.trim() !== '')
      this.selectedPlots = this.callOffData.plot_description.trim().split(',');
    this.originalDuration = this.callOffData.duration;

    forkJoin({
      plots: this._schedulerQuery.getPlots(this.callOffData.siteId).pipe(take(1)),
      originalCallOffs: this._schedulerQuery.getOriginalCallOffs(this.callOffData.siteId).pipe(take(1)),
      originalCallOffId: this._schedulerQuery.getOriginalCallOffId(this.callOffData.id).pipe(take(1)),
    })
      .pipe(
        catchError((error) => {
          console.error('Error loading data:', error);
          return of({ plots: [], originalCallOffs: [], originalCallOffId: null });
        }),
      )
      .subscribe(({ plots, originalCallOffs, originalCallOffId }) => {
        this.plotsList = plots;
        this.originalCallOffs = originalCallOffs;
        this.originalCallOffId = originalCallOffId;
        console.log(this.originalCallOffs.map((callOff) => callOff.id));
        console.log(this.originalCallOffId);
        this.isAllDataLoaded = true;
      });
  }

  closePopup(cancel: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit({ appointment: this.callOffData, cancel: cancel });
  }

  save(): void {
    if (this.isSaving) return;

    const ownerId = this.callOffData.isGhost ? this.callOffData.ownerId[1] : this.callOffData.ownerId[0];

    if (this.hasTimeSlotOverlap(ownerId)) {
      this.handleOverlapError();
      return;
    }

    this.isSaving = true;
    const model = this._schedulerMapper.mapAppointmentModelToCallOffDtoModel(this.callOffData);

    if (this.addNewSnag) {
      // TODO: Implement add new snag logic
    } else {
      this.updateExistingSnag(model);
    }
  }

  private hasTimeSlotOverlap(ownerId: number): boolean {
    return this._schedulerUtilities.checkForOverlap(
      this.callOffData.startDate,
      this.callOffData.endDate,
      ownerId,
      this.callOffData.id,
    );
  }

  private handleOverlapError(): void {
    this._schedulerUtilities.showErrorMessage('This time slot is already occupied. Please choose another slot.');
    this.callOffData.duration = this.originalDuration;
  }

  private updateExistingSnag(model: any): void {
    model.plot_description = this.selectedPlots.join(', ');
    this._schedulerCommand
      .updateSnagCallOff(model, this.originalCallOffId)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this._schedulerUtilities.showSuccessMessage(`Call Off ${this.callOffData.callref} Updated Successfully`);
          this.closePopup(false);
        },
        error: (error) => {
          console.error('Failed to update snag', error);
          this._schedulerUtilities.showErrorMessage('Failed to update snag');
        },
        complete: () => {
          this.isSaving = false;
        },
      });
  }

  getType(typeId: number) {
    return this._schedulerQuery.getType(typeId);
  }

  updateEndTime(): void {
    const durationInMinutes = (this.callOffData.duration / 100) * 10 * 60;
    const workingDayStartHour = 8;
    const workingDayEndHour = 18;
    const startDate = new Date(this.callOffData.startDate);

    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + durationInMinutes);

    const endOfDay = new Date(startDate);
    endOfDay.setHours(workingDayEndHour, 0, 0, 0);

    if (endDate > endOfDay) {
      const overflowMinutes = (endDate.getTime() - endOfDay.getTime()) / (1000 * 60);
      const nextWorkingDay = new Date(startDate);
      nextWorkingDay.setDate(startDate.getDate() + 1);
      nextWorkingDay.setHours(workingDayStartHour, 0, 0, 0);

      nextWorkingDay.setMinutes(nextWorkingDay.getMinutes() + overflowMinutes);
      this.callOffData.endDate = nextWorkingDay;
    } else this.callOffData.endDate = endDate;
  }

  formatCallOffText = (callOff: CalloffDto) => {
    return callOff ? `${callOff.callref} - ${callOff.service_description}` : '';
  };
}
