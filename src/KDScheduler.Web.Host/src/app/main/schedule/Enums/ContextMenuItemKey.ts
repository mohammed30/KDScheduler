export enum ContextMenuItemKey {
  Edit = 'Edit',
  Preview = 'Preview',
  ViewAuditLog = 'ViewAuditLog',
  Delete = 'Delete',
  RemoveFromCalendar = 'RemoveFromCalendar',
  AddOrEditNotes = 'AddOrEditNotes',
  Complete = 'Complete',
  Confirm = 'Confirm',
  Unconfirm = 'Unconfirm',
}

export const ContextMenuItemsConfig: Record<ContextMenuItemKey, { text: string; icon: string }> = {
  [ContextMenuItemKey.Edit]: { text: 'Edit', icon: 'dx-icon-edit' },
  [ContextMenuItemKey.Preview]: { text: 'Preview', icon: 'dx-icon-find' },
  [ContextMenuItemKey.ViewAuditLog]: { text: 'View Audit Log', icon: 'dx-icon-folder' },
  [ContextMenuItemKey.Delete]: { text: 'Delete', icon: 'dx-icon-trash' },
  [ContextMenuItemKey.RemoveFromCalendar]: { text: 'Remove From Calendar', icon: 'dx-icon-trash' },
  [ContextMenuItemKey.AddOrEditNotes]: { text: '', icon: '' },
  [ContextMenuItemKey.Complete]: { text: 'Complete', icon: 'dx-icon-taskcomplete' },
  [ContextMenuItemKey.Confirm]: { text: 'Confirm', icon: 'dx-icon-check' },
  [ContextMenuItemKey.Unconfirm]: { text: 'Unconfirm', icon: 'dx-icon-close' },
};
