export interface Customer {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  contactPerson: string;
}

export interface Plot {
  id: string;
  name: string;
  tasks: Task[];
  description: string;
  status: string;
  estimatedTime: number;
  assignedTo: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Color {
  id: string;
  name: string;
  backgroundColor: string;
  textColor: string;
  isDefault: boolean;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  plotId: string;
  plotName: string;
  status: string;
  priority: string;
  scheduledDate: Date;
  estimatedDuration: number;
  assignedTo: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  jobId: string;
  plotId: string;
  status: string;
  priority: string;
  estimatedDuration: number;
  actualDuration?: number;
  assignedTo: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  materials?: Material[];
  photos?: TaskPhoto[];
  checklist?: ChecklistItem[];
}

export interface Material {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  cost: number;
  taskId: string;
  addedBy: string;
  addedAt: Date;
}

export interface TaskPhoto {
  id: string;
  taskId: string;
  url: string;
  thumbnailUrl: string;
  description: string;
  takenBy: string;
  takenAt: Date;
}

export interface ChecklistItem {
  id: string;
  taskId: string;
  text: string;
  isCompleted: boolean;
  completedBy?: string;
  completedAt?: Date;
}

export interface VisitDetails {
  id: string;
  customerId: string;
  date: Date;
  status: string;
  notes: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  signOff?: SignOff;
  contact?: CustomerContact;
  jobsCompleted?: number;
  tasksCompleted?: number;
}

export interface AbortReason {
  id: string;
  reason: string;
  description: string;
  isDefault: boolean;
}

export interface AbortVisitRequest {
  visitId: string;
  reasonId: string;
  notes: string;
  abortedBy: string;
  abortedAt: Date;
}

export interface SignOff {
  id: string;
  visitId: string;
  customerName: string;
  customerSignature: string;
  customerSignatureDate: Date;
  technicianName: string;
  technicianSignature: string;
  technicianSignatureDate: Date;
  notes: string;
  createdAt: Date;
}

export interface CustomerContact {
  id: string;
  customerId: string;
  name: string;
  position: string;
  phone: string;
  email: string;
  isPrimary: boolean;
}

export interface CallOffNote {
  id: string;
  visitId: string;
  content: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  type: 'internal' | 'customer';
}

export interface JobCount {
  pending: number;
  'in progress': number;
  completed: number;
  cancelled: number;
  total: number;
}

export interface PlotStatus {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
}

export interface TaskStatus {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
}

export interface JobStatus {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
}

export interface PriorityLevel {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
}

export interface Extra {
  id: string;
  visitId: string;
  description: string;
  cost: number;
  approved: boolean;
  approvedBy?: string;
  approvedAt?: Date;
  createdBy: string;
  createdAt: Date;
}

export interface EmailContact {
  id: string;
  name: string;
  email: string;
}

export interface SignOffFormData {
  needsSignOffForm: boolean;
  formObtained?: boolean;
  formNotObtainedReason?: string;
  canObtainSignature?: boolean;
  customerName?: string;
  signatureNotObtainedReason?: string;
  signatureImage?: string;
  visitId?: string;
  selectedContacts?: EmailContact[];
  photoCount?: number;
  sendReport?: boolean;
} 