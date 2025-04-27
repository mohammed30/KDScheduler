import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';
import { TabletServiceProxy } from '../../../tablet/services/tablet.service';

@Component({
  selector: 'app-call-off-notes',
  templateUrl: './call-off-notes.component.html',
  styleUrls: ['./call-off-notes.component.scss'],
  providers: [TabletServiceProxy]
})
export class CallOffNotesComponent implements OnInit {
  callOffId: string;
  loading = false;
  error: string = null;
  notes: any[] = [];
  siteData: any = null;
  siteNotesSource: any;

  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService,
    private _TabletServiceProxy: TabletServiceProxy
  ) {}

  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    this.GetSiteNotes('2078'); // Using a static ID for now, ideally use this.callOffId
  }

  GetSiteNotes(siteid: string) {
    this.loading = true;
    this._TabletServiceProxy
      .GetSiteNotes(siteid)
      .pipe()
      .subscribe({
        next: (response) => {
          // console.log('Site Notes Response:', response);
          
          // Store the full response for reference
          // this.siteNotesSource = response.body;
          
          // Extract the site notes from the first item
          if (response.body?.result?.items?.length > 0) {
            this.siteData = response.body.result.items[0].site;
            console.log('Site Data loaded:', this.siteData);
          } else {
            console.log('No site data found in response');
            this.error = 'No site data found';
          }
          
          this.loading = false;
        },
        error: (err) => {
          console.error('Error fetching site notes:', err);
          this.error = 'Failed to load site notes. Please try again.';
          this.loading = false;
          
          // Load fallback data if needed
          this.loadFallbackData();
        }
      });
  }

  loadFallbackData(): void {
    // Create fallback data if API fails
    this.siteData = {
      notes_site: 'Site notes not available.',
      notes_ext_frames: 'External frames notes not available.',
      notes_int_frames: 'Internal frames notes not available.',
      notes_Sanitary: 'Sanitary notes not available.',
      notes_part_skiting: 'Part L Skirting notes not available.'
    };
  }
} 