import { Component, Input, OnInit } from '@angular/core';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { finalize, take } from 'rxjs';
import { tasksModel } from '../../models/tasks-model';
import { getDeletedTasksModel } from '../../models/get-deleted-tasks-model';

@Component({
  selector: 'app-deleted-calloffs',
  templateUrl: './deleted-calloffs.component.html',
  styleUrls: ['./deleted-calloffs.component.css'],
})
export class DeletedCalloffsComponent implements OnInit {
  @Input() isPopupVisible: boolean = false;
  calloffs: getDeletedTasksModel[] = [];
  searchTerm: string = '';
  columns = ['callref', 'typeid', 'status', 'createdBy', 'datescheduled', 'notes'];
  orderOptions = [
    { id: 'callref', name: 'Call Ref' },
    { id: 'status', name: 'Status' },
  ];
  selectedOrder = 'callref';
  isLoading: boolean = false;

  constructor(private callOffService: schedulerQueryService) {}

  ngOnInit() {
    this.loadCalloffs();
  }

  loadCalloffs() {
    this.isLoading = true;
    this.callOffService
      .getDeletedCalloffs()
      .pipe(
        finalize(() => (this.isLoading = false)),
        take(1),
      )
      .subscribe({
        next: (data) => {
          this.calloffs = data;
        },
        error: (error) => {
          console.error('Error fetching call offs:', error);
        },
      });
  }

  onOrderChange(event: any) {
    debugger;
    this.selectedOrder = event.target.value;
    if (this.selectedOrder === 'callref') {
      this.isLoading = true;
      this.calloffs.sort((a, b) => a.callref - b.callref);
      this.isLoading = false;
    }
    if (this.selectedOrder === 'status') {
      this.isLoading = true;
      this.calloffs.sort((a, b) => a.status.localeCompare(b.status));
      this.isLoading = false;
    }
  }
}
