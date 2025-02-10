import { Component, OnInit } from '@angular/core';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';
import { DxDraggableTypes } from 'devextreme-angular/ui/draggable';

@Component({
  selector: 'app-scheduler-accordion',
  templateUrl: './scheduler-accordion.component.html',
  styleUrls: ['./scheduler-accordion.component.css'],
})
export class SchedulerAccordionComponent implements OnInit {
  constructor(public _schedulerUtilities: SchedulerUtilitiesService) {}

  ngOnInit() {}

  onItemDragEnd(e: DxDraggableTypes.DragEndEvent) {
    if (e.toData) e.cancel = true;
  }

  onItemDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.itemData = e.fromData;
  }

  onListDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.cancel = true;
  }
}
