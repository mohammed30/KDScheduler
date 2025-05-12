import { Component, Input, Output, EventEmitter } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TabletServiceProxy } from '@app/tablet/services/tablet.service';

export interface Evidence {
  id: number;
  plotId: string;
  plotName: string;
  filePath: string;
  createdAt: string;
}

@Component({
  selector: 'app-evidence-gallery',
  templateUrl: './evidence-gallery.component.html',
  styleUrls: ['./evidence-gallery.component.scss'],
  providers: [TabletServiceProxy]
})
export class EvidenceGalleryComponent {
  @Input() plotId!: string;
  @Input() plotName!: string;
  @Input() visible = false;
  @Output() close = new EventEmitter<void>();

  evidenceList: Evidence[] = [];
  loading = false;

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private tabletService: TabletServiceProxy
  ) {}

  ngOnChanges() {
    if (this.visible && this.plotId) {
      // this.loadEvidence();
    }
  }

  loadEvidence(): void {
    this.loading = true;
    this.http.get<Evidence[]>(`/api/GetEvidence?plotId=${this.plotId}`)
      .subscribe({
        next: (list) => {
          this.evidenceList = list;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading evidence:', error);
          this.snackBar.open('Failed to load evidence', 'Close', { duration: 3000 });
          this.loading = false;
        }
      });
  }

  onAddPhoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const formData = new FormData();
      formData.append('file', file, file.name);
      formData.append('plotId', this.plotId);
      formData.append('plotName', this.plotName);

      this.loading = true;
      this.http.post('/api/UploadEvidence', formData).subscribe({
        next: () => {
          this.loadEvidence();
          this.snackBar.open('Photo uploaded successfully', 'Close', { duration: 2000 });
        },
        error: (error) => {
          console.error('Error uploading photo:', error);
          this.snackBar.open('Failed to upload photo', 'Close', { duration: 3000 });
          this.loading = false;
        }
      });
    }
  }

  onClose(): void {
    this.close.emit();
  }
} 