export enum StatusClassesWithGradient {
  Unavailable = '!bg-gradient-to-t !from-status-unavailable !to-white !text-black !border !border-status-unavailable',
  MeetingCosmetic = '!bg-gradient-to-t !from-status-meetingCosmetic !to-white !text-black !border !border-status-meetingCosmetic',
  Assigned = '!bg-gradient-to-t !from-status-assigned !to-white !text-black !border !border-status-assigned',
  AssignedSnag = '!bg-gradient-to-t !from-status-assignedSnag !to-white !text-black !border !border-status-assignedSnag',
  Meeting = '!bg-gradient-to-t !from-status-meeting !to-white !text-black !border !border-status-meeting',
  InOffice = '!bg-gradient-to-t !from-status-meeting !to-white !text-black !border !border-status-meeting',
  Completed = '!bg-gradient-to-t !from-status-completed !to-white !text-black !border !border-status-completed',
  PartComplete = '!bg-gradient-to-t !from-status-partComplete !to-white !text-black !border !border-status-partComplete',
  UnAssigned = '!bg-gradient-to-t !from-status-unAssigned !to-white !text-black !border !border-status-unAssigned',
  CompleteSnag = '!bg-gradient-to-t !from-status-snagAppointment !to-white !text-black !border !border-status-snagAppointment',
  SiteVisit = '!bg-gradient-to-t !from-status-siteVisit !to-white !text-black !border !border-status-siteVisit',
  Default = '!bg-gradient-to-t !from-status-default !to-white !text-black !border !border-status-default',
  SickAndHoliday = '!bg-gradient-to-t !from-status-sickAndHoliday !to-white !text-black !border !border-status-sickAndHoliday',
  Confirmed = '!bg-gradient-to-t !from-status-confirmed !to-white !text-black !border !border-status-confirmed',
  ConfirmedSnag = '!bg-gradient-to-t !from-status-confirmedSnag !to-white !text-black !border !border-status-confirmedSnag',
  Ghost = '!bg-gradient-to-t !from-status-ghost !to-white !text-white !border !border-status-ghost',
}

export enum StatusClassesWithoutGradient {
  Unavailable = '!bg-status-unavailable !text-black !border !border-status-unavailable',
  MeetingCosmetic = '!bg-status-meetingCosmetic !text-black !border !border-status-meetingCosmetic',
  Assigned = '!bg-status-assigned !text-black !border !border-status-assigned',
  AssignedSnag = '!bg-status-assignedSnag !text-black !border !border-status-assignedSnag',
  Meeting = '!bg-status-meeting !text-black !border !border-status-meeting',
  InOffice = '!bg-status-meeting !text-black !border !border-status-meeting',
  Completed = '!bg-status-completed !text-black !border !border-status-completed',
  PartComplete = '!bg-status-partComplete !text-black !border !border-status-partComplete',
  UnAssigned = '!bg-status-unAssigned !text-black !border !border-status-unAssigned',
  CompleteSnag = '!bg-status-snagAppointment !text-black !border !border-status-snagAppointment',
  SiteVisit = '!bg-status-siteVisit !text-black !border !border-status-siteVisit',
  Default = '!bg-status-default !text-black !border !border-status-default',
  SickAndHoliday = '!bg-status-sickAndHoliday !text-black !border !border-status-sickAndHoliday',
  Confirmed = '!bg-status-confirmed !text-black !border !border-status-confirmed',
  ConfirmedSnag = '!bg-status-confirmedSnag !text-black !border !border-status-confirmedSnag',
  Ghost = '!bg-status-ghost !text-white !border !border-status-ghost',
}

export enum StatusClassesSite {
  UnAssigned = '!bg-status-UnAssigned !text-black !border !border-status-UnAssigned',
  Unauthorised = '!bg-status-Unauthorised !text-black !border !border-status-Unauthorised',
  UnAssigned2 = '!bg-status-assigned2 !text-black !border !border-status-assigned2',
  Reminder = '!bg-status-Reminder !text-black !border !border-status-Reminder',
  Assigned = '!bg-status-Assigned !text-black !border !border-status-Assigned',
  PartAssigned = '!bg-status-PartAssigned !text-black !border !border-status-PartAssigned',
  Confirmed = '!bg-status-Confirmed !text-black !border !border-status-Confirmed',
  PartComplete = '!bg-status-PartComplete !text-black !border !border-status-PartComplete',
  Complete = '!bg-status-Complete !text-black !border !border-status-Complete',
  CompleteSplit = '!bg-status-CompleteSplit !text-black !border !border-status-CompleteSplit',
  Unknown = '!bg-status-Unknown !text-black !border !border-status-Unknown',

  //   return '*UnAssigned*';
  // case 2:
  //   return 'Unauthorised';
  // case 4:
  //   return 'UnAssigned';
  //   case 5:
  //     return 'Reminder';
  // case 6:
  //   return 'Assigned';
  // case 7:
  //   return 'Part Assigned';
  // case 8:
  //   return 'Confirmed';
  // case 9:
  //   return 'Part Complete';
  // case 10:
  //   return 'Complete';
  // case 11:
  //   return 'Complete (Split)';
  // default:
  //   return 'Unknown'; // Default case
}
