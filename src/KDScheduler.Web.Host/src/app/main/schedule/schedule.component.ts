import { Component, Injector, signal } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Appointment, Resource, schedulerService } from './scheduler.service';
import { DxDraggableTypes } from 'devextreme-angular/ui/draggable';
import { DxSchedulerTypes } from 'devextreme-angular/ui/scheduler';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { CalloffDto } from './models/callOffe';

@Component({
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.css'],
  animations: [appModuleAnimation()],
})
export class ScheduleComponent extends AppComponentBase {
  searchCallOffs: string;
  searchCustomers: string;
  currentTasks: CalloffDto[] = [];
  resourcesData: Resource[];
  currentDate: Date = new Date();
  cancellationTasks: CalloffDto[] = [];
  appointmentsData: Appointment[];
  draggingGroupName = 'tasksGroup';
  readonly panelOpenState = signal(true);
  accordionData = [];

  // The filtered arrays to be displayed
  filteredCurrentTasks: CalloffDto[] = [];
  filteredCancellationTasks: CalloffDto[] = [];
  selectedCustomer: Resource;
  isCustomerDialogVisible = false;

  constructor(
    injector: Injector,
    private schedulerService: schedulerService,
  ) {
    super(injector);
    this.schedulerService.getTasks().subscribe((tasks) => {
      // debugger;
      this.currentTasks = tasks;
      this.filterCallOffs();
    });
    this.resourcesData = this.schedulerService.getResources();
    this.appointmentsData = this.schedulerService.getAppointments();

    // Initialize filtered tasks based on static tasks
    this.filteredCurrentTasks = [...this.currentTasks];
    this.filteredCancellationTasks = [];

    // Assign accordion data with references to the filtered tasks
    this.accordionData = [
      {
        title: 'Outstanding Call-Offs',
        tasks: this.filteredCurrentTasks,
      },
      {
        title: 'Cancellation Call-Offs',
        tasks: this.filteredCancellationTasks,
      },
    ];
    // console.log(this.accordionData);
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
      const draggedTask = e.itemData as CalloffDto;
      if (panel === 'current') {
        this.moveTask(this.cancellationTasks, this.currentTasks, draggedTask);
      } else if (panel === 'cancellation') {
        this.moveTask(this.currentTasks, this.cancellationTasks, draggedTask);
      }
      e.cancel = true;
    }
  }

  moveTask(fromList: CalloffDto[], toList: CalloffDto[], task: CalloffDto) {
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

  filterCallOffs() {
    const searchTerm = this.searchCallOffs.toLowerCase();
    this.filteredCurrentTasks = this.currentTasks.filter((task) => task.staff.toLowerCase().includes(searchTerm));
    this.filteredCancellationTasks = this.cancellationTasks.filter((task) =>
      task.staff.toLowerCase().includes(searchTerm),
    );
  }

  onCustomerSelected(event: any) {
    const selectedCustomerText = event.selectedItem?.text;
    if (selectedCustomerText) {
      this.selectedCustomer = this.resourcesData.find((c) => c.text === selectedCustomerText);
      this.isCustomerDialogVisible = true;
    }
  }
}
