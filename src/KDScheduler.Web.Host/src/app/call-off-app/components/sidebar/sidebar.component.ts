import { Component, Input, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  @Input() otherJobsCount: number = 1;
  callOffId: string = '1'; // Default static ID as fallback
  currentUrl: string;
  siteId: number | null = null;
  constructor(
    public router: Router,
    private route: ActivatedRoute
  ) {
    // Log current route for debugging
    this.currentUrl = this.router.url;
    console.log('Current router URL:', this.currentUrl);
  }
  
  ngOnInit(): void {
    this.route.root.queryParams.subscribe(() => {
      let route = this.route.root;
      while (route.firstChild) {
        route = route.firstChild;
      }
      
      const id = route.snapshot.params['id'];
      
      if (id) {
        console.log('ID from deeply nested route:', id);
        this.siteId = +id;
      } else {
        console.warn('No ID found in route, using default ID: 1');
        this.siteId = 1;
      }
    });
  }
  
  
  // Define navigation items with consistent paths
  navItems = [
    { name: 'Back to Home', route: 'main' },
    // { name: 'calloff', route: 'details' },
    { name: 'Overview', route: 'home' },
    { name: 'Contacts', route: 'contacts' },
    { name: 'My Notes', route: 'my-notes' },
    { name: 'Call Off Notes', route: 'call-off-notes' },
    { name: 'Extras', route: 'extras' },
    { name: 'Other Jobs', route: 'other-jobs', hasBadge: true },
    { name: 'Sign Off', route: 'sign-off' }
    // { name: 'o', route: 'overview2' },
  ];
  
  navigateTo(route: string): void {
    console.log('Navigating to route:', route);
    console.log('Current URL before navigation:', this.router.url);
    
    try {
      // Handle special routes
      if (route === 'main') {
        // Navigate back to main tablet page
        console.log('Navigating to main tablet page');
        this.router.navigate(['/tablet/main']);
        return;
      }
      if (route === 'home') {
        // Navigate back to main tablet page
        console.log('Navigating to main tablet page');
        this.router.navigate(['/tablet/call-offs/205']);
        // this.router.navigate(['/tablet/call-offs/205']);
        return;
      }
      
      // Match the navigation format from main.component.ts
      if (route === 'overview' || route === 'details') {
        console.log(`Navigating to /tablet/call-offs/${this.callOffId}`);
        this.router.navigate(['/tablet/call-offs', this.callOffId]);
      } else {
        console.log(`Navigating to ${route}`);
        this.router.navigate(['/', route]);
      }
    } catch (error) {
      console.error('Navigation error:', error);
      this.router.navigate(['/']);
    }
  }
} 