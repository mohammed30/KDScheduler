import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DateTime } from 'luxon';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { CallOffStatus } from '../../Enums/call-off-status';
import { Resource } from '../../models/applicator-model';
import { take } from 'rxjs';
import { OutStandingCallOffDto } from '../../models/vcall-off-service-model';
import { tasksModel } from '../../models/tasks-model';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';

@Component({
  selector: 'app-outstanding-task-popup',
  templateUrl: './outstanding-task-popup.component.html',
  styleUrls: ['./outstanding-task-popup.component.css'],
})
export class OutstandingTaskPopupComponent implements OnInit {
  @Input() isVisible: boolean = false;
  @Input() currentTasks: tasksModel[] = [];
  @Input() cancellationTasks: tasksModel[] = [];
  @Input() selectedApplicator: Resource;
  @Output() onClose = new EventEmitter();
  @Output() onTaskSelected = new EventEmitter();

  isLoading: boolean = false;
  outStandingCallOffs: OutStandingCallOffDto[] = [];
  selectedCallOff: OutStandingCallOffDto = null;
  saveButtonOptions = this.createButtonOptions('Save', 'success', 'save', () => this.addNewCallOff());
  cancelButtonOptions = this.createButtonOptions('Cancel', 'danger', 'close', () => this.closePopup(), 'outlined');

  constructor(
    private _sceduleCommand: schedulerCommandService,
    private _scedulerQuery: schedulerQueryService,
  ) {}

  ngOnInit(): void {
    this._scedulerQuery
      .GetAllOutStandingCallOffs()
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.outStandingCallOffs = res;
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  private createButtonOptions(
    text: string,
    type: string,
    icon: string,
    onClick: () => void,
    stylingMode = 'contained',
  ) {
    return {
      text,
      type,
      stylingMode: stylingMode,
      icon,
      onClick,
    };
  }

  selectTask(task: any) {
    this.selectedCallOff = task.selectedRowKeys[0] as OutStandingCallOffDto;
  }

  closePopup() {
    this.isVisible = false;
    this.onClose.emit();
  }

  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      e.rowElement.classList.remove('!bg-popup-rowColorForOutstanding', '!text-black');
      e.rowElement.classList.add('!bg-popup-rowColorForOutstanding', '!text-black');
    }
  }

  addNewCallOff() {
    if (!this.selectedCallOff) {
      this._sceduleCommand.showMessageInPopup('Please select a task', MessagesTypes.error);
      return;
    }
    if (!this.selectedApplicator) {
      this._sceduleCommand.showMessageInPopup('Please select an applicator', MessagesTypes.error);
      return;
    }
    this._sceduleCommand.showMessageInPopup('adding new call off not compelted yet...', MessagesTypes.error);
    return;
    this.isLoading = true;
    const newCallOff = new CalloffDto();
    newCallOff.id = this.selectedCallOff.id;
    newCallOff.typeid = this.selectedCallOff.typeId;
    newCallOff.status = CallOffStatus.Assigned;
    newCallOff.staff = this.selectedApplicator.text;
    newCallOff.staffid = this.selectedApplicator.id;
    newCallOff.endDate = DateTime.fromISO(this.selectedCallOff.dateScheduled);
    newCallOff.startDate = DateTime.fromISO(this.selectedCallOff.dateScheduled);

    this._sceduleCommand
      .updateCallOffSchedule(newCallOff)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this._sceduleCommand.showMessageInPopup('CallOff assigned successfully', MessagesTypes.success);
          this.onTaskSelected.emit();
          this.closePopup();
        },
        error: (err) => {
          this.isLoading = false;
          console.error(err);
        },
      });
  }
}
