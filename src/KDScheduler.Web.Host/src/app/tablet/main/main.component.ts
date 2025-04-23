import { Component, Injector, OnInit, OnDestroy } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tablet-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css']
})
export class MainComponent extends AppComponentBase implements OnInit, OnDestroy {
  currentDateTime: Date = new Date();
  private dateTimeInterval: any;
  
  // Tab management
  selectedTabIndex = 0;
  tabs = [
    { text: 'Open Jobs' },
    { text: 'Completed Jobs' }
  ];
  
  // Mock job data
  openJobs = [
    // { id: 1, title: 'HVAC Repair', customer: 'John Smith', address: '123 Main St', scheduled: '2023-05-15 09:00', priority: 'In Progress' },
    // { id: 2, title: 'Electrical Inspection', customer: 'Sarah Johnson', address: '456 Oak Ave', scheduled: '2023-05-15 11:30', priority: 'Not Started' },
    // { id: 3, title: 'Plumbing Service', customer: 'David Williams', address: '789 Pine Rd', scheduled: '2023-05-15 14:00', priority: 'High' },
    // { id: 4, title: 'Security System Install', customer: 'Michelle Brown', address: '234 Elm St', scheduled: '2023-05-16 10:00', priority: 'Low' },
    // { id: 5, title: 'Flooring Measurement', customer: 'Robert Davis', address: '567 Maple Ln', scheduled: '2023-05-16 13:00', priority: 'Medium' }
  ];
  
  completedJobs = [
    { id: 101, title: 'AC Installation', customer: 'Lisa Anderson', address: '890 Cedar Blvd', completed: '2023-05-14 15:30', notes: 'Completed on time' },
    { id: 102, title: 'Furnace Repair', customer: 'Mark Wilson', address: '345 Spruce Dr', completed: '2023-05-14 11:45', notes: 'Replaced filter, adjusted settings' },
    { id: 103, title: 'Water Heater Service', customer: 'Jennifer Taylor', address: '678 Birch St', completed: '2023-05-13 16:20', notes: 'Flushed system, replaced anode rod' },
    { id: 104, title: 'Thermostat Install', customer: 'Thomas Moore', address: '901 Aspen Ct', completed: '2023-05-13 09:15', notes: 'Installed new smart thermostat' },
    { id: 105, title: 'Duct Cleaning', customer: 'Jessica Lewis', address: '234 Walnut Way', completed: '2023-05-12 14:00', notes: 'Cleaned all vents and ducts' },
    { id: 106, title: 'Insulation Check', customer: 'Kevin Harris', address: '567 Chestnut Rd', completed: '2023-05-12 10:30', notes: 'Added insulation in attic' },
    { id: 107, title: 'Annual Maintenance', customer: 'Patricia Clark', address: '890 Poplar Ave', completed: '2023-05-11 13:45', notes: 'All systems operating normally' },
    { id: 108, title: 'Filter Replacement', customer: 'Daniel Martinez', address: '123 Willow St', completed: '2023-05-11 09:00', notes: 'Replaced filters in all units' },
    { id: 109, title: 'System Assessment', customer: 'Nancy Thompson', address: '456 Cherry Ln', completed: '2023-05-10 16:00', notes: 'Recommended upgrade options' },
    { id: 110, title: 'Maintenance Plan Setup', customer: 'Edward Garcia', address: '789 Hickory Dr', completed: '2023-05-10 11:30', notes: 'Customer signed annual plan' },
    { id: 111, title: 'Cooling System Check', customer: 'Karen Rodriguez', address: '234 Sequoia Pl', completed: '2023-05-09 14:15', notes: 'System operating efficiently' },
    { id: 112, title: 'Heater Inspection', customer: 'Richard Lee', address: '567 Redwood Ct', completed: '2023-05-09 10:00', notes: 'Cleared error code, system reset' }
  ];
  
  // Mock call-off data
  callOffs = [
    { id: 201, title: 'Call Off #201', customer: 'Emma Wilson', location: 'North Tower Site', status: 'In Progress', amount: 1250.00 },
    { id: 202, title: 'Call Off #202', customer: 'James Miller', location: 'East Wing Project', status: 'Not Started', amount: 950.50 },
    { id: 203, title: 'Call Off #203', customer: 'Olivia Brown', location: 'South Plaza Development', status: 'In Progress', amount: 2100.00 },
    { id: 204, title: 'Call Off #204', customer: 'Noah Davis', location: 'West Street Renovation', status: 'In Progress', amount: 1575.25 },
    { id: 205, title: 'Call Off #205', customer: 'Sophia Clark', location: 'Downtown Office Building', status: 'Not Started', amount: 780.00 },
  ];
  
  constructor(
    injector: Injector,
    private router: Router
  ) {
    super(injector);
  }

  ngOnInit(): void {
    // Update the current date time every minute
    this.dateTimeInterval = setInterval(() => {
      this.currentDateTime = new Date();
    }, 60000);
    
    // Update tab counts
    this.updateTabCounts();
  }

  ngOnDestroy(): void {
    // Clear the interval when component is destroyed
    if (this.dateTimeInterval) {
      clearInterval(this.dateTimeInterval);
    }
  }
  
  updateTabCounts(): void {
    const openCount = this.openJobs.length + this.callOffs.length;
    const completedCount = this.completedJobs.length;
    
    this.tabs[0].text = `Open Jobs (${openCount})`;
    this.tabs[1].text = `Completed Jobs (${completedCount})`;
  }

  selectTab(e: any): void {
    if (e && e.component) {
      this.selectedTabIndex = e.component.option('selectedIndex');
    }
  }

  viewJobDetails(type: string, id: number, event?: Event): void {
    if (event) {
      event.stopPropagation(); // Prevent the card click from triggering when button is clicked
    }
    
    this.router.navigate([`/tablet/job/${type}/${id}`]);
  }
  
  viewCallOffDetails(id: number, event?: Event): void {
    if (event) {
      event.stopPropagation(); // Prevent the card click from triggering when button is clicked
    }
    
    this.router.navigate(['/tablet/call-offs', id]);
  }

  logout(): void {
    this.notify.info('Logging out...');
    
    // Simulate logout with a small delay
    setTimeout(() => {
      this.router.navigate(['/tablet-login']);
    }, 500);
  }
} 