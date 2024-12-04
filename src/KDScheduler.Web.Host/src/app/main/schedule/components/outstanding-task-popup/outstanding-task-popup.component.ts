import { NotifyService } from 'abp-ng2-module';
import { finalize, take } from 'rxjs/operators';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { tasksModel } from '../../models/tasks-model';
import { CalloffModel } from '../../models/calloff-model';
import { CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';

@Component({
  selector: 'app-outstanding-task-popup',
  templateUrl: './outstanding-task-popup.component.html',
  styleUrls: ['./outstanding-task-popup.component.css'],
})
export class OutstandingTaskPopupComponent {
  @Input() tasks!: tasksModel[];
  @Input() isVisible: boolean = false;
  @Output() onClose = new EventEmitter();
  @Output() onTaskSelected = new EventEmitter();

  isLoading: boolean = false;

  constructor(
    private calloffService: schedulerCommandService,
    private notify: NotifyService,
  ) {
    console.log('OutstandingTask', this.tasks);
  }

  selectTask(task: any) {
    this.isLoading = true;

    this.calloffService
      .getCallOffForEdit(task.selectedRowKeys[0].id)
      .pipe(
        finalize(() => (this.isLoading = false)),
        take(1),
      )
      .subscribe({
        next: (data) => {
          console.log('Task data:', data);
          this.calloffService.CreateOrEditCalloff(data).subscribe({
            next: () => {
              this.notify.success('Task added successfully');
              this.onTaskSelected.emit();
              this.closePopup();
            },
            error: (err) => {
              this.notify.error('Failed to update task');
              console.error('Error updating task:', err);
            },
          });
        },
        error: (err) => {
          this.notify.error('Failed to create task');
          console.error('Error creating task:', err);
        },
      });
  }

  closePopup() {
    this.isVisible = false;
    this.onClose.emit();
  }
}
