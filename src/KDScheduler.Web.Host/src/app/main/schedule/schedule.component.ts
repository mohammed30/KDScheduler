import { Component, Injector, signal } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Appointment, Priority, Resource, schedulerService, Task } from './scheduler.service';
import { DxDraggableTypes } from 'devextreme-angular/ui/draggable';
import { DxSchedulerTypes } from 'devextreme-angular/ui/scheduler';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.css'],
  animations: [appModuleAnimation()],
})
export class ScheduleComponent extends AppComponentBase {
  currentTasks: Task[] = [];
  cancellationTasks: Task[] = [];
  resourcesData: Resource[];
  prioritiesData: Priority[];
  appointmentsData: Appointment[];
  draggingGroupName = 'appointmentsGroup';
  readonly panelOpenState = signal(true);
  currentDate: Date = new Date();

  constructor(
    injector: Injector,
    private schedulerService: schedulerService,
  ) {
    super(injector);
    this.currentTasks = this.schedulerService.getTasks();
    this.resourcesData = this.schedulerService.getResources();
    this.prioritiesData = this.schedulerService.getPriorities();
    this.appointmentsData = this.schedulerService.getAppointments();
  }

  onAppointmentRemove = (e: DxSchedulerTypes.AppointmentDraggingRemoveEvent) => {
    const index = this.appointmentsData.indexOf(e.itemData);
    if (index >= 0) {
      this.appointmentsData.splice(index, 1);
      this.cancellationTasks.push(e.itemData);
    }
  };

  onAppointmentAdd = (e: DxSchedulerTypes.AppointmentDraggingAddEvent) => {
    const index = this.currentTasks.indexOf(e.fromData);
    if (index >= 0) {
      this.currentTasks.splice(index, 1);
      this.appointmentsData.push(e.itemData);
    }
  };

  onTaskDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.itemData = e.fromData;
  }

  onTaskDragEnd(e: DxDraggableTypes.DragEndEvent, panel: string) {
    if (e.toData) {
      const draggedTask = e.itemData as Task;
      if (panel === 'current') {
        this.moveTask(this.cancellationTasks, this.currentTasks, draggedTask);
      } else if (panel === 'cancellation') {
        this.moveTask(this.currentTasks, this.cancellationTasks, draggedTask);
      }
      e.cancel = true;
    }
  }

  moveTask(fromList: Task[], toList: Task[], task: Task) {
    const index = fromList.indexOf(task);
    if (index >= 0) {
      fromList.splice(index, 1);
      toList.push(task);
    }
  }

  dropCurrentTasks(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.currentTasks, event.previousIndex, event.currentIndex);
  }

  dropCancellationTasks(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.cancellationTasks, event.previousIndex, event.currentIndex);
  }

  onListDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.cancel = true;
  }

  onItemDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.itemData = e.fromData;
  }

  onItemDragEnd(e: DxDraggableTypes.DragEndEvent) {
    if (e.toData) {
      e.cancel = true;
    }
  }
}
