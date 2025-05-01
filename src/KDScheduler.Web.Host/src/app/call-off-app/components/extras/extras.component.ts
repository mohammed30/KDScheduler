import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';
import { MatDialog } from '@angular/material/dialog';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-extras',
  templateUrl: './extras.component.html',
  styleUrls: ['./extras.component.scss']
})
export class ExtrasComponent implements OnInit {
  callOffId: string;
  callOffTitle: string = 'Bug Tester'; // Default title, will be updated from service
  loading = true;
  error: string = null;
  extras: any[] = [];
  popupVisible = false;

  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService,
    private dialog: MatDialog,
    private router: Router // Add router for navigation
  ) {
    // Listen for navigation events to detect when returning from add/edit screen
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      // Check if this is our extras route and reload data
      if (this.router.url.includes('/extras') && !this.router.url.includes('/add') && !this.router.url.includes('/edit')) {
        this.loadExtras();
      }
    });
  }

  onAddExtra(): void {
    // Navigate to the add-extra route instead of opening a dialog
    this.router.navigate(['extras/add'], { 
      relativeTo: this.route.parent,
      state: { 
        callOffId: this.callOffId,
        callOffTitle: this.callOffTitle 
      }
    });
  }
  
  // Method to edit an existing extra
  onEditExtra(extra: any): void {
    this.router.navigate(['extras/edit', extra.id], { 
      relativeTo: this.route.parent,
      state: { 
        extra: extra,
        callOffId: this.callOffId,
        callOffTitle: this.callOffTitle 
      }
    });
  }
  
  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    
    if (this.callOffId) {
      // If callOffId isn't found in URL, set a default value for testing
      if (!this.callOffId) {
        this.callOffId = '107132';
      }
      
      // In a real implementation, we would fetch the call off details
      // including the title from the service
      // this.callOffService.getCallOffDetails(this.callOffId)
      //   .subscribe(details => {
      //     this.callOffTitle = details.title;
      //   });
      
      this.loadExtras();
    }
  }

  loadExtras(): void {
    this.loading = true;

    // This is where you would normally call a service to get actual data
    // For demo purposes, we'll set dummy data after a slight delay to simulate loading
    setTimeout(() => {
      // Load extras from service
      // For now, set some dummy data
      this.extras = [
        { 
          id: 1, 
          name: 'Additional Inspection',
          description: 'Complete a thorough inspection of the property', 
          price: 75.00,
          selected: false
        },
        { 
          id: 2, 
          name: 'Emergency Callout',
          description: 'Additional fee for emergency service', 
          price: 100.00,
          selected: false
        },
        { 
          id: 3, 
          name: 'Extended Warranty',
          description: 'Provide extended warranty on parts and labor', 
          price: 50.00,
          selected: false
        }
      ];
      this.loading = false;
    }, 500);
  }

  toggleExtra(extra: any): void {
    extra.selected = !extra.selected;
  }

  getTotalPrice(): number {
    return this.extras
      .filter(extra => extra.selected)
      .reduce((sum, extra) => sum + extra.price, 0);
  }

  saveExtras(): void {
    const selectedExtras = this.extras.filter(extra => extra.selected);
    console.log('Saving selected extras:', selectedExtras);
    // Here we would send to the service
  }
} 