import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';

export interface Contact {
  id: string;
  name: string;
  role?: string;
  phoneNumber: string;
  email?: string;
  isEmergency?: boolean;
  hasLabel?: boolean;
}

@Component({
  selector: 'app-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss']
})
export class ContactsComponent implements OnInit {
  callOffId: string = '107132';
  loading = false; // Set to false to skip loading state
  error: string = null;
  
  displayedColumns: string[] = ['name', 'phoneNumber', 'email'];
  dataSource = new MatTableDataSource<Contact>([]);
  
  @ViewChild(MatSort) sort: MatSort;

  staticContacts: Contact[] = [
    {
      id: '1',
      name: 'Bethany (Office)',
      phoneNumber: '07700 900123',
      email: 'beth@kirbyproseal.co.uk',
      isEmergency: false,
      hasLabel: true
    },
    {
      id: '2',
      name: 'Mike - Site Manager',
      phoneNumber: '07700 900456',
      email: 'mike@kirbyproseal.co.uk',
      isEmergency: false,
      hasLabel: true
    },
    {
      id: '3',
      name: 'Sarah - Admin',
      phoneNumber: '',
      email: 'sarah@kirbyproseal.co.uk',
      isEmergency: false,
      hasLabel: true
    }
  ];

  constructor() {}

  ngOnInit(): void {
    // Use static data instead of loading from service
    this.dataSource = new MatTableDataSource(this.staticContacts);
    
    // Mark names with labels
    this.staticContacts.forEach(contact => {
      contact.hasLabel = contact.name.includes('(') || contact.name.includes('-');
    });
  }

  /**
   * Initiates a phone call
   */
  callContact(phoneNumber: string): void {
    // Implement call functionality or integration
    console.log(`Calling ${phoneNumber}`);
  }
} 