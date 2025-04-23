/**
 * Enums for the Call-Off application
 */

export enum VisitStatus {
  NotStarted = 'Not Started',
  InProgress = 'In Progress',
  Completed = 'Completed',
  Aborted = 'Aborted'
}

export enum JobStatusEnum {
  Pending = 'pending',
  InProgress = 'in progress',
  Completed = 'completed',
  Cancelled = 'cancelled'
}

export enum TaskStatusEnum {
  NotStarted = 'not started',
  InProgress = 'in progress',
  Completed = 'completed',
  Blocked = 'blocked',
  Cancelled = 'cancelled'
}

export enum PlotStatusEnum {
  Active = 'active',
  Inactive = 'inactive',
  InProgress = 'in progress',
  Completed = 'completed'
}

export enum PriorityEnum {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Critical = 'critical'
}

export enum NoteType {
  Internal = 'internal',
  Customer = 'customer'
}

export enum ExtraApprovalStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected'
}

export enum MaterialUnit {
  Each = 'each',
  Meter = 'meter',
  Kilogram = 'kilogram',
  Liter = 'liter',
  Hour = 'hour',
  Piece = 'piece'
}

export enum SignOffStatus {
  Pending = 'pending',
  Signed = 'signed',
  Rejected = 'rejected'
}

export enum CallOffActionType {
  StartVisit = 'start_visit',
  CompleteVisit = 'complete_visit',
  AbortVisit = 'abort_visit',
  AddNote = 'add_note',
  AddTask = 'add_task',
  CompleteTask = 'complete_task',
  CancelTask = 'cancel_task',
  AddMaterial = 'add_material',
  AddPhoto = 'add_photo',
  SignOff = 'sign_off'
} 