import { ChangeDetectorRef, Injectable } from '@angular/core';
import { schedulerCommandService } from './scheduler-command.service';
import { schedulerQueryService } from './scheduler-query.service';
import { SchedulerUtilitiesService } from './scheduler-utilities.service';
import { finalize, take } from 'rxjs';
import { Appointment } from '../models/calloff-model';
import { CallOffType } from '../Enums/call-off-type';
import { ContextMenuItemKey, ContextMenuItemsConfig } from '../Enums/ContextMenuItemKey';
import { DxSchedulerComponent } from '@node_modules/devextreme-angular';
import { CallOffStatus } from '../Enums/call-off-status';
import { VCalloffService } from '../models/vcall-off-service-model';
import { CompleteParams, SelectedServiceDto } from '../models/selected-service-dto';
import dxScheduler from '@node_modules/devextreme/ui/scheduler';
import { moreDetailCallOffPopupParamters } from '../models/callOff-models-for-detail';
import { AppointmentCondition } from '../Enums/appointment-condition';
import { tasksModel } from '../models/tasks-model';
import { PopupInOffecDataModel } from '../models/popup-inOffec-data-model';
import { SchedulerMapperService } from './scheduler-mapper.service';

@Injectable()
export class SchedulerContextMenuService {
  isPopForEditSnag = false;
  popupForAddVisible = false;
  isPopopNotesVisible = false;
  isPopupAuditLogVisible = false;
  isPopupInOfficeVisible = false;
  isPopupEditCallOffVisible = false;
  isPopupEditMeetingVisible = false;
  isPopupDetailforSelectedTaskVisible = false;
  popupCompletionCallback: (completionDate: Date, isPartComplete: boolean) => void;

  selectedCallref!: number;
  contextMenuItems: any[] = [];

  // Popup Confirmation Complete Configurations
  completionDate: Date;
  isPartComplete = false;
  showPartComplete = false;
  isPopupForConfirmCompelteVisiable = false;
  selectedAppointmentForUpdateStatus: Appointment;
  selectedAppointmentToUpdate = new Appointment();
  selectedAppointment: moreDetailCallOffPopupParamters = null;

  popupInOfficData!: PopupInOffecDataModel;

  constructor(
    private _schedulerMapper: SchedulerMapperService,
    private _schedulerCommand: schedulerCommandService,
    private _schedulerQueryService: schedulerQueryService,
    private _schedulerUtilities: SchedulerUtilitiesService,
  ) {}

  printPopupAsPDF(callOffId: number, callRef: number) {
    this._schedulerUtilities.isAppointmentFeched = false;
    this._schedulerQueryService
      .exportCallOffToPdf(callOffId)
      .pipe(
        take(1),
        finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
      )
      .subscribe({
        next: (base64Pdf) => {
          const byteCharacters = atob(base64Pdf);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const file = new Blob([byteArray], { type: 'application/pdf' });
          const fileURL = URL.createObjectURL(file);
          const newTab = window.open();

          if (newTab) {
            newTab.document.write(`
            <html>
              <head>
                <title>Call Off Report ${callRef}</title>
              </head>
              <body style="margin:0;">
                <embed src="${fileURL}" type="application/pdf" width="100%" height="100%"/>
              </body>
            </html>
          `);
            newTab.document.close();
          }
        },
        error: (err) => {
          this._schedulerUtilities.showErrorMessage(`Error generating PDF: ${err.message}`);
        },
      });
  }

  getConditionBasedMenu(element: Appointment, scheduler: any, message: any, cdr: any): any[] {
    const isInOffice = element.typeId === CallOffType.InOffice;
    const isUnavailable = element.typeId === CallOffType.UnAvailable;
    const isSickAndHoliday = element.typeId === CallOffType.SickAndHoliday;

    if (isInOffice || isUnavailable)
      return [
        {
          ...ContextMenuItemsConfig[ContextMenuItemKey.Delete],
          onItemClick: () => this.deleteAppointment(element, false, true, scheduler, message, cdr),
        },
      ];
    else if (isSickAndHoliday) return [];

    return [];
  }

  getGhostContextMenu(element: Appointment, scheduler: any, cdr: any, message: any): any[] {
    return [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Edit],
        onItemClick: () => this.updateAppointment(element),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.GoToCallOff],
        onItemClick: () => this._schedulerUtilities.onCallOffSearch(element.callref, scheduler, cdr),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveFromCalendar],
        onItemClick: () => this.deleteAppointment(element, true, true, scheduler, message, cdr),
      },
    ];
  }

  getDefaultMenuItems(element: Appointment, scheduler: any, message: any, cdr: any): any[] {
    const notesText = element.note_count > 0 ? 'Edit/Add Notes' : 'Add Notes';
    ContextMenuItemsConfig[ContextMenuItemKey.AddOrEditNotes] = {
      text: notesText,
      icon: element.note_count > 0 ? 'dx-icon-edit' : 'dx-icon-add',
    };

    const deleteSubMenu = [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.DeleteSingle],
        onItemClick: () => this.deleteAppointment(element, false, true, scheduler, message, cdr),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.DeleteGroup],
        onItemClick: () => this.deleteAppointment(element, false, false, scheduler, message, cdr),
      },
    ];

    const removeSubMenu = [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveSingle],
        onItemClick: () => this.deleteAppointment(element, true, true, scheduler, message, cdr),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveGroup],
        onItemClick: () => this.deleteAppointment(element, true, false, scheduler, message, cdr),
      },
    ];

    const deleteMenuItem =
      element.index_staff_qty > 1
        ? {
            ...ContextMenuItemsConfig[ContextMenuItemKey.Delete],
            items: deleteSubMenu,
          }
        : {
            ...ContextMenuItemsConfig[ContextMenuItemKey.Delete],
            onItemClick: () => this.deleteAppointment(element, false, true, scheduler, message, cdr),
          };

    const removeMenuItem =
      element.index_staff_qty > 1
        ? {
            ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveFromCalendar],
            items: removeSubMenu,
          }
        : {
            ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveFromCalendar],
            onItemClick: () => this.deleteAppointment(element, true, true, scheduler, message, cdr),
          };

    return [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Edit],
        onItemClick: () => this.updateAppointment(element),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Preview],
        onItemClick: () => this.printPopupAsPDF(element.id, element.callref),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.ViewAuditLog],
        onItemClick: () => {
          this.isPopupAuditLogVisible = true;
          this.selectedCallref = element.callref;
        },
      },
      deleteMenuItem,
      removeMenuItem,
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.AddOrEditNotes],
        onItemClick: () => {
          this.isPopopNotesVisible = true;
          this.selectedCallref = element.callref;
        },
      },
    ];
  }

  addStatusSpecificItems(element: Appointment, scheduler: any, cdr: any): void {
    const statusSpecificItems: any[] = [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Complete],
        onItemClick: () => this.updateStatus(element, CallOffStatus.Completed, scheduler, cdr),
      },
    ];

    if (element.status === CallOffStatus.Assigned) {
      statusSpecificItems.push({
        ...ContextMenuItemsConfig[ContextMenuItemKey.Confirm],
        onItemClick: () => this.updateStatus(element, CallOffStatus.Confirmed, scheduler, cdr),
      });
    } else if (element.status === CallOffStatus.Confirmed) {
      statusSpecificItems.push({
        ...ContextMenuItemsConfig[ContextMenuItemKey.Unconfirm],
        onItemClick: () => this.updateStatus(element, CallOffStatus.Assigned, scheduler, cdr),
      });
    }

    if (element.status === CallOffStatus.Completed) {
      const completeIndex = statusSpecificItems.findIndex(
        (item) => item.text === ContextMenuItemsConfig[ContextMenuItemKey.Complete].text,
      );
      if (completeIndex >= 0) statusSpecificItems.splice(completeIndex, 1);
    }

    const editIndex = this.contextMenuItems.findIndex(
      (item) => item.text === ContextMenuItemsConfig[ContextMenuItemKey.Edit].text,
    );
    if (editIndex >= 0) this.contextMenuItems.splice(editIndex + 1, 0, ...statusSpecificItems);
    else this.contextMenuItems.push(...statusSpecificItems);
  }

  private updateStatus(element: Appointment, newStatus: CallOffStatus, scheduler: any, cdr: any): void {
    if (newStatus === CallOffStatus.Completed) this.showCompletionPopup(element);
    else {
      const params: CompleteParams = {
        newStatus,
        dateComplete: null,
        selectedServices: [],
        callRef: element.callref,
      };

      this.executeUpdateStatus(params, scheduler, cdr);
    }
  }

  private showCompletionPopup(element: Appointment): void {
    this.selectedCallref = element.callref;
    this.selectedAppointmentForUpdateStatus = element;
    this.showPartComplete = ![
      CallOffType.Snag,
      CallOffType.Extra,
      CallOffType.Meeting,
      CallOffType.InOffice,
      CallOffType.SnagExtra,
      CallOffType.UnAvailable,
    ].includes(element.typeId);

    this.isPopupForConfirmCompelteVisiable = true;
  }

  handleConfirmation(
    event: { completionDate: Date; isPartComplete: boolean; selectedServices: VCalloffService[] },
    scheduler: any,
    message: any,
    cdr: any,
  ) {
    const newStatus = CallOffStatus.Completed;

    if (event.selectedServices.length > 0) {
      message.confirm(
        'There are partially completed services. Complete call-off and create a separate snag call-off?',
        'Create Snag Calloff?',
        (result: boolean) => {
          if (result) {
            const selectedServices: SelectedServiceDto[] = event.selectedServices.map((service: VCalloffService) => ({
              id: service.id,
              qty: service.qty,
              doneQty: service.done,
              status: service.status,
            }));

            const params: CompleteParams = {
              newStatus,
              selectedServices,
              dateComplete: event.completionDate.toISOString(),
              callRef: this.selectedAppointmentForUpdateStatus.callref,
            };

            this.executeUpdateStatus(params, scheduler, cdr);
          }
        },
      );
    } else {
      const params: CompleteParams = {
        newStatus,
        selectedServices: [],
        dateComplete: event.completionDate.toISOString(),
        callRef: this.selectedAppointmentForUpdateStatus.callref,
      };

      this.executeUpdateStatus(params, scheduler, cdr);
    }
  }

  private executeUpdateStatus(params: CompleteParams, scheduler: dxScheduler, cdr: any): void {
    this._schedulerUtilities.isAppointmentFeched = false;

    this._schedulerCommand
      .UpdateCallOffStatus(params)
      .pipe(
        take(1),
        finalize(() => {
          this._schedulerUtilities.isAppointmentFeched = true;
          cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          const index = this._schedulerUtilities.appointmentsData.findIndex((x) => x.callref === params.callRef);
          const element = this._schedulerUtilities.appointmentsData.find((x) => x.callref === params.callRef);

          if (index !== -1 && element) {
            element.status = params.newStatus;
            this._schedulerUtilities.appointmentsData[index] = element;
            if (
              params.newStatus === CallOffStatus.Completed &&
              this.selectedAppointmentForUpdateStatus.typeId === CallOffType.CallOff
            )
              this.updateAppointment(element);

            this._schedulerUtilities.getTasks();
            scheduler.updateAppointment(this._schedulerUtilities.appointmentsData[index], element);
            this._schedulerUtilities.showSuccessMessage(`Status updated for call off ${params.callRef} successfully`);
            this._schedulerUtilities.focusOnCallOff(params.callRef);
          }
        },
        error: (error) => {
          this._schedulerUtilities.showErrorMessage('Failed to update status.');
          console.error(`Failed to update status:: ${error}`);
        },
      });
  }

  private updateAppointment(appointmentData: Appointment): void {
    this.selectedAppointmentToUpdate = appointmentData;

    switch (appointmentData.typeId) {
      case CallOffType.Meeting:
        this.isPopupEditMeetingVisible = true;
        break;

      case CallOffType.Snag:
      case CallOffType.SnagExtra:
      case CallOffType.Extra:
        this.isPopForEditSnag = true;
        break;

      default:
        this.isPopupEditCallOffVisible = true;
        break;
    }
  }

  onCloseEditCallOffPopup(event: { appointment: Appointment; cancel: boolean }, scheduler: DxSchedulerComponent): void {
    if (this.isPopForEditSnag) this.isPopForEditSnag = false;
    if (this.isPopupEditCallOffVisible) this.isPopupEditCallOffVisible = false;
    if (this.isPopupEditMeetingVisible) this.isPopupEditMeetingVisible = false;
    if (event.cancel) return;
    const existingAppointment = this._schedulerUtilities.appointmentsData.filter((x) => x.id === event.appointment.id);

    existingAppointment.forEach((calloff) => {
      scheduler.instance.updateAppointment(calloff, event.appointment);
    });
    this._schedulerUtilities.focusOnCallOff(event.appointment.callref);
  }

  private deleteAppointment(
    appointmentData: Appointment,
    isRemove = false,
    isSingle = true,
    scheduler: any,
    message: any,
    cdr: ChangeDetectorRef,
  ): void {
    const action = isRemove ? 'Remove' : 'Delete';
    const messageText = `Are you sure you want to ${action} this '${appointmentData.text}' appointment?`;
    const titleText = `${action} Appointment`;

    const performDeletion = () => {
      this._schedulerUtilities.isAppointmentFeched = false;
      this._schedulerCommand
        .deleteCalloff(appointmentData.id, appointmentData.callref, isRemove, isSingle)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerUtilities.getTasks();
            scheduler.instance.deleteAppointment(appointmentData);
            this._schedulerUtilities.showSuccessMessage(`CallOff ${action}d successfully: ${appointmentData.callref}`);
            cdr.detectChanges();
            this._schedulerUtilities.isAppointmentFeched = true;
          },
          error: (error) => {
            this._schedulerUtilities.showErrorMessage(`Failed to ${action} appointment.`);
            console.error(`Failed to ${action.toLowerCase()} appointment: ${error}`);
            this._schedulerUtilities.isAppointmentFeched = true;
          },
        });
    };

    const removeGhost = () => {
      this._schedulerUtilities.isAppointmentFeched = false;
      this._schedulerCommand
        .removeGhostFromCalendar(appointmentData.callref)
        .pipe(
          take(1),
          finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
        )
        .subscribe({
          next: () => {
            this._schedulerUtilities.getTasks();
            scheduler.instance.deleteAppointment(appointmentData);
            this._schedulerUtilities.showSuccessMessage(`CallOff ${action}d successfully: ${appointmentData.callref}`);
          },
          error: (error) => {
            this._schedulerUtilities.showErrorMessage(`Failed to ${action} appointment.`);
            console.error(`Failed to ${action.toLowerCase()} appointment: ${error}`);
          },
        });
    };

    if (!isRemove) {
      message.confirm(messageText, titleText, (result) => {
        if (result) performDeletion();
      });
    } else {
      if (appointmentData.isGhost) removeGhost();
      else performDeletion();
    }
  }

  onNotePopupClose(event: { isCancel: boolean; isAddNote: boolean; isRemoveNote: boolean }, scheduler: any): void {
    this.isPopopNotesVisible = false;
    if (event.isCancel && !event.isAddNote && !event.isRemoveNote) return;
    this._schedulerUtilities.isAppointmentFeched = false;
    const callOffs = this._schedulerUtilities.appointmentsData.filter((x) => x.callref === this.selectedCallref);
    callOffs.forEach((calloff) => {
      const targetCallOff = this._schedulerUtilities.appointmentsData.find((x) => x.id == calloff.id);
      if (event.isAddNote) calloff.note_count++;
      if (event.isRemoveNote) calloff.note_count--;
      scheduler.instance.updateAppointment(targetCallOff, calloff);
      this._schedulerUtilities.focusOnCallOff(this.selectedCallref);
    });

    this._schedulerUtilities.isAppointmentFeched = true;
  }

  //-----------------------------------------------------------------------------------
  openInOfficeDialog(startDate: Date, ownerId: number[]): void {
    this.popupInOfficData = { startDate, type: 'In Office', ownerId: ownerId, typeId: 6, status: 6 };
    this.isPopupInOfficeVisible = true;
  }

  openUnavailableDialog(startDate: Date, ownerId: number[]): void {
    this.popupInOfficData = { startDate, type: 'Unavailable', ownerId: ownerId, typeId: 10, status: 6 };
    this.isPopupInOfficeVisible = true;
  }
  //-----------------------------------------------------------------------------------
  onTaskClick(task: tasksModel) {
    const taskData = this._schedulerUtilities.findTaskDataById(task.id);

    if (taskData) {
      const appointment = this._schedulerMapper.mappTaskModelToAppointmentModel(taskData);
      this.openPopupDetailforSelectedTask(appointment);
    }
  }

  openPopupDetailforSelectedTask(data: Appointment): void {
    const conditions = this._schedulerQueryService.getAppointmentCondition(data.typeId, data.status);
    const { status, typeId, index_staff_qty, isGhost } = data;

    if (conditions) {
      const isInOffice = conditions === AppointmentCondition.IsInOffice;
      const isUnavailable = conditions === AppointmentCondition.IsUnavailable;
      const isSickAndHoliday = conditions === AppointmentCondition.IsSickAndHoliday;
      if (isUnavailable || isInOffice || isSickAndHoliday) return;
    }

    const color = this._schedulerUtilities.getStatusColor(status, typeId, index_staff_qty, isGhost, true);
    this.selectedAppointment = { color: color, appointment: data };
    this.isPopupDetailforSelectedTaskVisible = true;
  }

  onCloseDetailPopup() {
    this.isPopupDetailforSelectedTaskVisible = false;
    this.selectedAppointment = null;
  }
}
