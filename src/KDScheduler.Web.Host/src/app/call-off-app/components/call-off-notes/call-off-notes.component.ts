import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';

@Component({
  selector: 'app-call-off-notes',
  templateUrl: './call-off-notes.component.html',
  styleUrls: ['./call-off-notes.component.scss']
})
export class CallOffNotesComponent implements OnInit {
  callOffId: string;
  loading = true;
  error: string = null;
  notes: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService
  ) {}

  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    
    if (this.callOffId) {
      this.loadNotes();
    }
  }

  loadNotes(): void {
    this.loading = true;
    // Load notes from service
    // For now, set some dummy data
    this.notes = [
      { id: 1, text: 'Initial site assessment completed', date: new Date(Date.now() - 7 * 86400000), author: 'System' },
      { id: 2, text: 'Call-off created for customer site', date: new Date(Date.now() - 6 * 86400000), author: 'System' },
      { id: 3, text: 'Job assigned to John Doe', date: new Date(Date.now() - 5 * 86400000), author: 'Admin' },
      { id: 4, text: 'Customer confirmed availability for the scheduled date', date: new Date(Date.now() - 2 * 86400000), author: 'Jane Smith' }
    ];
    this.loading = false;
  }
} 