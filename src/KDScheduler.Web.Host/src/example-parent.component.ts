import { Component, OnInit } from '@angular/core';
import { CallOffParams } from './app/tablet/call-off-detail/call-off-detail.component';

@Component({
  selector: 'app-example-parent',
  templateUrl: './example-parent.component.html',
  styleUrls: ['./example-parent.component.scss']
})
export class ExampleParentComponent implements OnInit {
  callOffParams: CallOffParams = {
    siteId: 'site-123',
    customerId: 'customer-456',
    callOffNumber: '107132'
  };

  constructor() {}

  ngOnInit(): void {
    // You could also set these parameters dynamically
    // For example, fetching from another service or user input
  }

  updateCallOffParams(newParams: CallOffParams): void {
    // Example method to update the parameters dynamically
    this.callOffParams = { ...this.callOffParams, ...newParams };
  }
} 