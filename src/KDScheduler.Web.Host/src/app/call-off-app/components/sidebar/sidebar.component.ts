import { Component, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  @Input() otherJobsCount: number = 1;
  callOffId: string;
  
  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Extract callOffId from the parent route
    this.route.parent.params.subscribe(params => {
      this.callOffId = params['id'];
    });
  }
  
  // Define navigation items
  navItems = [
    { name: 'Call Off', route: '/call-off' },
    { name: 'Contacts', route: '/contacts' },
    { name: 'My Notes', route: '/my-notes' },
    { name: 'Call Off Notes', route: '/call-off-notes' },
    { name: 'Extras', route: '/extras' },
    { name: 'Other Jobs', route: '/other-jobs', hasBadge: true },
    { name: 'Sign Off', route: '/sign-off' }
  ];
  
  navigateTo(route: string): void {
    // Append callOffId to route if available
    if (this.callOffId) {
      this.router.navigate([route, this.callOffId]);
    } else {
      this.router.navigate([route]);
    }
  }
} 