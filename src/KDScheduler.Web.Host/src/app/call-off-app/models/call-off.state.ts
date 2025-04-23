import { 
  Customer, 
  Plot, 
  Job, 
  Task, 
  VisitDetails, 
  AbortReason, 
  Color,
  JobCount,
  CustomerContact,
  CallOffNote,
  Extra,
  Material,
  TaskPhoto,
  SignOff
} from './call-off.models';

/**
 * Represents the loading state of various data in the call-off app
 */
export interface LoadingState {
  customer: boolean;
  plots: boolean;
  jobs: boolean;
  tasks: boolean;
  visit: boolean;
  colors: boolean;
  abortReasons: boolean;
  contacts: boolean;
  notes: boolean;
  extras: boolean;
  signOff: boolean;
}

/**
 * Represents the error state of various operations in the call-off app
 */
export interface ErrorState {
  customer?: string;
  plots?: string;
  jobs?: string;
  tasks?: string;
  visit?: string;
  colors?: string;
  abortReasons?: string;
  startVisit?: string;
  completeVisit?: string;
  abortVisit?: string;
  contacts?: string;
  notes?: string;
  extras?: string;
  signOff?: string;
}

/**
 * Represents the overall state of the call-off app
 */
export interface CallOffState {
  customerId?: string;
  customer?: Customer;
  plots: Plot[];
  jobs: Job[];
  tasks: Task[];
  currentVisit?: VisitDetails;
  abortReasons: AbortReason[];
  colors: Color[];
  jobCounts?: JobCount;
  contacts: CustomerContact[];
  notes: CallOffNote[];
  extras: Extra[];
  materials: Material[];
  photos: TaskPhoto[];
  signOff?: SignOff;
  loading: LoadingState;
  error: ErrorState;
}

/**
 * Represents a notification for user feedback
 */
export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  action?: {
    label: string;
    callback: () => void;
  };
}

/**
 * Represents a filter for job listings
 */
export interface JobFilter {
  status?: string[];
  priority?: string[];
  searchText?: string;
  plotId?: string;
  assignedTo?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

/**
 * Represents pagination state
 */
export interface PaginationState {
  pageSize: number;
  currentPage: number;
  totalItems: number;
  totalPages: number;
}

/**
 * Represents a sort configuration
 */
export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

/**
 * Represents user permissions for the call-off app
 */
export interface CallOffPermissions {
  canStartVisit: boolean;
  canCompleteVisit: boolean;
  canAbortVisit: boolean;
  canAddNotes: boolean;
  canEditNotes: boolean;
  canAddExtras: boolean;
  canApproveExtras: boolean;
  canAddTasks: boolean;
  canEditTasks: boolean;
  canCompleteTasks: boolean;
  canSignOff: boolean;
} 