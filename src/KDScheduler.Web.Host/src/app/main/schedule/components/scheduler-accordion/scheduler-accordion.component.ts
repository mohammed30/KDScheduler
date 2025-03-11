import { Component, OnDestroy, OnInit } from '@angular/core';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';
import { DxDraggableTypes } from 'devextreme-angular/ui/draggable';
import { accordionModel } from '../../models/accordion-model';
import { Subscription } from '@node_modules/rxjs/dist/types';

@Component({
  selector: 'app-scheduler-accordion',
  templateUrl: './scheduler-accordion.component.html',
  styleUrls: ['./scheduler-accordion.component.css'],
})
export class SchedulerAccordionComponent implements OnInit, OnDestroy {
  filteredAccordionData: accordionModel[] = [];
  private searchText: string = '';
  private subscription!: Subscription;

  constructor(public _schedulerUtilities: SchedulerUtilitiesService) {}

  ngOnInit() {
    this.subscription = this._schedulerUtilities.accordionData$.subscribe((data) => {
      this.filteredAccordionData = [...data];
      this.filterAccordionData(); // Re-filter when data updates
    });
  }

  onItemDragEnd(e: DxDraggableTypes.DragEndEvent) {
    if (e.toData) e.cancel = true;
  }

  onItemDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.itemData = e.fromData;
  }

  onListDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.cancel = true;
  }

  onSearchChange(e: any) {
    this.searchText = (e.value || '').toLowerCase();
    this.filterAccordionData();
  }

  private filterAccordionData() {
    if (!this.searchText) {
      this.filteredAccordionData = [...this._schedulerUtilities.accordionData];
    } else {
      this.filteredAccordionData = this._schedulerUtilities.accordionData
        .map((section) => ({
          ...section,
          tasks: section.tasks?.filter((task) => task.callRef?.toString().toLowerCase().includes(this.searchText)),
        }))
        .filter((section) => section.tasks?.length > 0);
    }
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
