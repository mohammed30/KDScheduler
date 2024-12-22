import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { tasksModel } from '../../models/tasks-model';
import { DateTime } from 'luxon';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { StatusClasses } from '../../Enums/status-color';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { CallOffStatus } from '../../Enums/call-off-status';
import { Resource } from '../../models/applicator-model';
import { take } from 'rxjs';

@Component({
  selector: 'app-outstanding-task-popup',
  templateUrl: './outstanding-task-popup.component.html',
  styleUrls: ['./outstanding-task-popup.component.css'],
})
export class OutstandingTaskPopupComponent {
  @Input() tasks!: tasksModel[];
  @Input() isVisible: boolean = false;
  @Input() selectedApplicator: Resource;
  @Output() onClose = new EventEmitter();
  @Output() onTaskSelected = new EventEmitter();

  isLoading: boolean = false;

  constructor(
    private _sceduleCommand: schedulerCommandService,
    private _scedulerQuery: schedulerQueryService,
  ) {
    console.log('OutstandingTaskPopupComponent', this.tasks);
  }

  selectTask(task: any) {
    const selectedTask = task.selectedRowKeys[0] as tasksModel;
    this.isLoading = true;
    const newCallOff = new CalloffDto();
    newCallOff.id = selectedTask.id;
    newCallOff.typeid = selectedTask.typeId;
    newCallOff.status = CallOffStatus.Assigned;
    newCallOff.staff = this.selectedApplicator.text;
    newCallOff.staffid = this.selectedApplicator.id;
    newCallOff.endDate = DateTime.fromISO(selectedTask.dateScheduled);
    newCallOff.startDate = DateTime.fromISO(selectedTask.dateScheduled);

    this._sceduleCommand
      .updateCallOffSchedule(newCallOff)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this._sceduleCommand.showMessageInPopup('Task assigned successfully', false, false);
          this.onTaskSelected.emit();
          this.closePopup();
        },
        error: (err) => {
          this.isLoading = false;
          console.error(err);
        },
      });
  }

  closePopup() {
    this.isVisible = false;
    this.onClose.emit();
  }

  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data.status;
      const typeId = e.data.typeId;

      e.rowElement.classList.remove(...Object.values(StatusClasses).flatMap((cls) => cls.split(' ')));
      const colorClasses = this._scedulerQuery.getStatusColor(status, typeId);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }
}
