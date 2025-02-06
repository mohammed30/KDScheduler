import { Component, OnInit } from '@angular/core';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';
import { DxDraggableTypes } from '@node_modules/devextreme-angular/ui/draggable';
import { SchedulerContextMenuService } from '../../services/scheduler-context-menu.service';

@Component({
  selector: 'app-scheduler-accordion',
  templateUrl: './scheduler-accordion.component.html',
  styleUrls: ['./scheduler-accordion.component.css'],
})
export class SchedulerAccordionComponent implements OnInit {
  constructor(
    public _schedulerUtilities: SchedulerUtilitiesService,
    public _schedulerContextMenu: SchedulerContextMenuService,
  ) {}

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
