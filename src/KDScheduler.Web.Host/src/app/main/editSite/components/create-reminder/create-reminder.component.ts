
/* create-reminder.component.ts */
import { Component } from '@angular/core';

@Component({
  selector: 'app-create-reminder',
  templateUrl: './create-reminder.component.html',
  styleUrls: ['./create-reminder.component.css']
})
export class CreateReminderComponent {
  isPopupVisible = false;
  callOffData = [
    { calloff: '64898', scheduled: '', assignedTo: '', type: 'Call Off' },
    { calloff: '64448', scheduled: '23/11/2021', assignedTo: 'Ben Woolman', type: 'Call Off' }
  ];

  cancel() {
    this.isPopupVisible = false;
  }

  saveReminder() {
    // Logic to save the reminder
    console.log('Reminder saved');
    this.isPopupVisible = false;
  }
}