import { Task } from './tasks-model';

export interface accordionModel {
  title: string;
  tasks: Task[];
  isExpanded: boolean;
}
