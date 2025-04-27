import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { TabletServiceProxy } from '../../../tablet/services/tablet.service';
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
  styleUrls: ['./contacts.component.scss'],
  providers: [TabletServiceProxy]
})
export class ContactsComponent implements OnInit {
  callOffId: string = '546';
  loading = true;
  error: string = null;
  
  displayedColumns: string[] = ['name', 'phoneNumber', 'email'];
  dataSource = new MatTableDataSource<Contact>([]);
  
  @ViewChild(MatSort) sort: MatSort;

  
  siteContacts: Contact[] = [];

  constructor(private _TabletServiceProxy: TabletServiceProxy) {}

  ngOnInit(): void {
    this.GetSiteContact(this.callOffId);
  }

  GetSiteContact(siteid: string) {
    this._TabletServiceProxy
      .GetSiteContact(siteid)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
          // Map the site contacts to our Contact interface
          this.siteContacts = itemsArray.map((item) => {
            const contact = item.site_Contact;
            return {
              id: contact.Site_Contact_id.toString(),
              name: contact.fullName.trim(),
              role: contact.position.trim(),
              phoneNumber: contact.telephone.trim(),
              email: contact.email.trim(),
              hasLabel: contact.position && contact.position.trim().length > 0
            };
          });
          
          // Update the data source with the site contacts
          this.dataSource = new MatTableDataSource(this.siteContacts);
          this.loading = false;
          
          // Fall back to static contacts if no site contacts are found
          if (this.siteContacts.length === 0) {
            // this.dataSource = new MatTableDataSource(this.staticContacts);
          }
        },
        error: (err) => {
          console.error('Error fetching contacts:', err);
          this.error = 'Failed to load contacts. Please try again.';
          this.loading = false;
          // Fall back to static contacts
          // this.dataSource = new MatTableDataSource(this.staticContacts);
        }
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