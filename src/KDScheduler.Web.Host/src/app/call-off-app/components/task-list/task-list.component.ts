import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { Task } from '../../models/call-off.models';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnChanges {
  @Input() tasks: Task[] = [];
  @Input() showControls = true;
  @Input() showJobInfo = false;
  @Input() isCompact = false;
  @Input() filter: 'all' | 'completed' | 'pending' | 'in-progress' = 'all';
  
  @Output() taskSelected = new EventEmitter<Task>();
  @Output() taskCompleted = new EventEmitter<Task>();
  @Output() taskCancelled = new EventEmitter<Task>();
  @Output() taskStarted = new EventEmitter<Task>();
  @Output() filterChanged = new EventEmitter<string>();
  
  filteredTasks: Task[] = [];
  taskCounts = {
    all: 0,
    completed: 0,
    pending: 0,
    inProgress: 0
  };
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes.tasks || changes.filter) {
      this.updateTaskCounts();
      this.applyFilter();
    }
  }
  
  private updateTaskCounts(): void {
    if (!this.tasks || this.tasks.length === 0) {
      this.taskCounts = { all: 0, completed: 0, pending: 0, inProgress: 0 };
      return;
    }
    
    this.taskCounts.all = this.tasks.length;
    this.taskCounts.completed = this.tasks.filter(t => t.status?.toLowerCase() === 'completed').length;
    this.taskCounts.pending = this.tasks.filter(t => t.status?.toLowerCase() === 'pending').length;
    this.taskCounts.inProgress = this.tasks.filter(t => 
      t.status?.toLowerCase() === 'in progress' || t.status?.toLowerCase() === 'in-progress'
    ).length;
  }
  
  private applyFilter(): void {
    if (!this.tasks) {
      this.filteredTasks = [];
      return;
    }
    
    switch (this.filter) {
      case 'completed':
        this.filteredTasks = this.tasks.filter(t => 
          t.status?.toLowerCase() === 'completed'
        );
        break;
      case 'pending':
        this.filteredTasks = this.tasks.filter(t => 
          t.status?.toLowerCase() === 'pending'
        );
        break;
      case 'in-progress':
        this.filteredTasks = this.tasks.filter(t => 
          t.status?.toLowerCase() === 'in progress' || t.status?.toLowerCase() === 'in-progress'
        );
        break;
      case 'all':
      default:
        this.filteredTasks = [...this.tasks];
        break;
    }
    
    // Sort tasks by priority and creation date
    this.filteredTasks.sort((a, b) => {
      const priorityOrder = { high: 1, medium: 2, low: 3 };
      
      const aPriority = (a.priority?.toLowerCase() || 'low') as 'high' | 'medium' | 'low';
      const bPriority = (b.priority?.toLowerCase() || 'low') as 'high' | 'medium' | 'low';
      
      // First sort by priority
      if (priorityOrder[aPriority] !== priorityOrder[bPriority]) {
        return priorityOrder[aPriority] - priorityOrder[bPriority];
      }
      
      // Then by creation date (newest first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }
  
  setFilter(filter: 'all' | 'completed' | 'pending' | 'in-progress'): void {
    this.filter = filter;
    this.applyFilter();
    this.filterChanged.emit(filter);
  }
  
  onTaskSelect(task: Task): void {
    this.taskSelected.emit(task);
  }
  
  onTaskComplete(task: Task, event: Event): void {
    event.stopPropagation();
    this.taskCompleted.emit(task);
  }
  
  onTaskCancel(task: Task, event: Event): void {
    event.stopPropagation();
    this.taskCancelled.emit(task);
  }
  
  onTaskStart(task: Task, event: Event): void {
    event.stopPropagation();
    this.taskStarted.emit(task);
  }
  
  getTaskStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'green';
      case 'in progress':
      case 'in-progress':
        return 'blue';
      case 'pending':
        return 'orange';
      case 'cancelled':
        return 'red';
      default:
        return 'gray';
    }
  }
  
  getTaskPriorityIcon(priority: string): string {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'arrow_upward';
      case 'medium':
        return 'remove';
      case 'low':
        return 'arrow_downward';
      default:
        return 'remove';
    }
  }
  
  getTaskPriorityClass(priority: string): string {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'priority-high';
      case 'medium':
        return 'priority-medium';
      case 'low':
        return 'priority-low';
      default:
        return 'priority-medium';
    }
  }
} 