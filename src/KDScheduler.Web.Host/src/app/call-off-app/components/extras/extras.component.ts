import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';

@Component({
  selector: 'app-extras',
  templateUrl: './extras.component.html',
  styleUrls: ['./extras.component.scss']
})
export class ExtrasComponent implements OnInit {
  callOffId: string;
  loading = true;
  error: string = null;
  extras: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService
  ) {}

  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    
    if (this.callOffId) {
      this.loadExtras();
    }
  }

  loadExtras(): void {
    this.loading = true;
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