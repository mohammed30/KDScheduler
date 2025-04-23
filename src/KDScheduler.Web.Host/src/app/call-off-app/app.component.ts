import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class AppComponent implements OnInit {
  activeNavItem = 'dashboard';
  title = 'KD Scheduler';

  constructor(private router: Router) {}

  ngOnInit() {
    // Set the active nav item based on the current route
    const path = this.router.url.split('/')[1] || 'dashboard';
    this.activeNavItem = path;
  }

  navigateTo(route: string) {
    this.activeNavItem = route;
    this.router.navigate([route]);
  }

  callOffData = {
    id: '',
    title: '',
    total: 0,
    otherJobsCount: 0
  };

  // Mock call-off data
  mockCallOffData = {
    id: '107132',
    title: 'Bug Tester',
    total: 1250.00,
    status: 'In Progress',
    customer: {
      name: 'Acme Construction',
      address: '123 Main St, City',
      contactName: 'John Doe',
      phone: '555-1234',
      email: 'john@example.com'
    },
    plots: [
      {
        id: 'P101',
        tasks: 3,
        status: 'In Progress'
      },
      {
        id: 'P102',
        tasks: 2,
        status: 'Completed'
      },
      {
        id: 'P103',
        tasks: 4,
        status: 'Not Started'
      },
      {
        id: 'P104',
        tasks: 1,
        status: 'Issues'
      }
    ],
    otherJobsCount: 5,
    contacts: [
      {
        name: 'Bethany - Office',
        phone: '555-6789',
        email: 'beth@kirbyproseal.co.uk'
      },
      {
        name: 'Mike - Site Manager',
        phone: '555-4321',
        email: 'mike@kirbyproseal.co.uk'
      },
      {
        name: 'Sarah - Admin',
        phone: '',
        email: 'sarah@kirbyproseal.co.uk'
      }
    ]
  };

  // Mock contacts data
  contacts = [
    {
      name: 'Bethany - Office',
      phone: '555-6789',
      email: 'beth@kirbyproseal.co.uk'
    },
    {
      name: 'Mike - Site Manager',
      phone: '555-4321',
      email: 'mike@kirbyproseal.co.uk'
    },
    {
      name: 'Sarah - Admin',
      phone: '',
      email: 'sarah@kirbyproseal.co.uk'
    }
  ];
} 