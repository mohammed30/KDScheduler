import { JobStatusEnum, PriorityEnum, TaskStatusEnum, PlotStatusEnum } from './call-off.enums';

/**
 * Default status colors for job statuses
 */
export const JOB_STATUS_COLORS: Record<JobStatusEnum, string> = {
  [JobStatusEnum.Pending]: '#b0bec5',      // Blue Grey
  [JobStatusEnum.InProgress]: '#42a5f5',   // Blue
  [JobStatusEnum.Completed]: '#66bb6a',    // Green
  [JobStatusEnum.Cancelled]: '#ef5350'     // Red
};

/**
 * Default status colors for task statuses
 */
export const TASK_STATUS_COLORS: Record<TaskStatusEnum, string> = {
  [TaskStatusEnum.NotStarted]: '#b0bec5',  // Blue Grey
  [TaskStatusEnum.InProgress]: '#42a5f5',  // Blue
  [TaskStatusEnum.Completed]: '#66bb6a',   // Green
  [TaskStatusEnum.Blocked]: '#ff9800',     // Orange
  [TaskStatusEnum.Cancelled]: '#ef5350'    // Red
};

/**
 * Default status colors for plot statuses
 */
export const PLOT_STATUS_COLORS: Record<PlotStatusEnum, string> = {
  [PlotStatusEnum.Active]: '#42a5f5',      // Blue
  [PlotStatusEnum.Inactive]: '#b0bec5',    // Blue Grey
  [PlotStatusEnum.InProgress]: '#ff9800',  // Orange
  [PlotStatusEnum.Completed]: '#66bb6a'    // Green
};

/**
 * Default priority colors
 */
export const PRIORITY_COLORS: Record<PriorityEnum, string> = {
  [PriorityEnum.Low]: '#b0bec5',           // Blue Grey
  [PriorityEnum.Medium]: '#66bb6a',        // Green
  [PriorityEnum.High]: '#ff9800',          // Orange
  [PriorityEnum.Critical]: '#ef5350'       // Red
};

/**
 * Default pagination settings
 */
export const DEFAULT_PAGE_SIZE = 25;
export const DEFAULT_PAGE_SIZES = [10, 25, 50, 100];

/**
 * Default sort configurations
 */
export const DEFAULT_JOB_SORT = {
  field: 'scheduledDate',
  direction: 'asc' as const
};

export const DEFAULT_TASK_SORT = {
  field: 'priority',
  direction: 'desc' as const
};

/**
 * Default date format
 */
export const DEFAULT_DATE_FORMAT = 'dd/MM/yyyy';

/**
 * Default time format
 */
export const DEFAULT_TIME_FORMAT = 'HH:mm';

/**
 * Default datetime format
 */
export const DEFAULT_DATETIME_FORMAT = 'dd/MM/yyyy HH:mm';

/**
 * API endpoints for call-off app
 */
export const API_ENDPOINTS = {
  CUSTOMERS: '/api/services/app/CallOff/GetCustomerInfo',
  PLOTS: '/api/services/app/CallOff/GetPlots',
  JOBS: '/api/services/app/CallOff/GetJobs',
  JOB_COUNTS: '/api/services/app/CallOff/GetJobCounts',
  TASKS: '/api/services/app/CallOff/GetTasks',
  COLORS: '/api/services/app/CallOff/GetColors',
  VISIT: '/api/services/app/CallOff/GetCurrentVisit',
  START_VISIT: '/api/services/app/CallOff/StartVisit',
  COMPLETE_VISIT: '/api/services/app/CallOff/CompleteVisit',
  ABORT_VISIT: '/api/services/app/CallOff/AbortVisit',
  ABORT_REASONS: '/api/services/app/CallOff/GetAbortReasons',
  CONTACTS: '/api/services/app/CallOff/GetContacts',
  NOTES: '/api/services/app/CallOff/GetNotes',
  EXTRAS: '/api/services/app/CallOff/GetExtras',
  MATERIALS: '/api/services/app/CallOff/GetMaterials',
  PHOTOS: '/api/services/app/CallOff/GetPhotos',
  SIGN_OFF: '/api/services/app/CallOff/GetSignOff'
}; 