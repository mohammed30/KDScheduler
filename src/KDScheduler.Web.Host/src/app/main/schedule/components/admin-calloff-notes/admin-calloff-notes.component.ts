import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { VSiteNotesModel } from '../../models/vsite-notes-model';
import { finalize, take } from 'rxjs';
import { DateTime } from 'luxon';
import { NotifyService } from '@node_modules/abp-ng2-module';

@Component({
  selector: 'app-admin-calloff-notes',
  templateUrl: './admin-calloff-notes.component.html',
  styleUrls: ['./admin-calloff-notes.component.css'],
})
export class AdminCalloffNotesComponent implements OnInit {
  @Input() callRef!: number;
  @Input() isMainPopupVisible = true;
  @Output() onClose = new EventEmitter();

  showDeleted = false;
  isDataLoaded = false;
  flagAsImportant = false;
  isTextEditorPopupVisible = false;
  notes: VSiteNotesModel[] = [];
  filteredNotes: VSiteNotesModel[] = [];
  newNoteText: string = '';

  constructor(
    private notify: NotifyService,
    private cdr: ChangeDetectorRef,
    private schedulerQueryService: schedulerQueryService,
  ) {}

  addButtonOptions = this.createButtonOptions('Add', 'success', 'plus', () => this.openTextEditor());
  closeButtonOptions = this.createButtonOptions('Close', 'danger', 'close', () => this.closePopup(), 'outlined');
  saveButtonOptions = this.createButtonOptions('Save', 'success', 'save', () => this.saveNewNote());
  cancelButtonOptions = this.createButtonOptions('Cancel', 'danger', 'close', () => this.closeTextEditor(), 'outlined');

  ngOnInit() {
    this.loadNotes();
  }

  private createButtonOptions(
    text: string,
    type: string,
    icon: string,
    onClick: () => void,
    stylingMode = 'contained',
  ) {
    return {
      text,
      type,
      stylingMode: stylingMode,
      icon,
      onClick,
    };
  }

  private loadNotes() {
    this.isDataLoaded = false;
    this.schedulerQueryService
      .getVSiteNotes(this.callRef)
      .pipe(take(1))
      .subscribe({
        next: (notes) => {
          notes.forEach((note) => {
            note.staff = note.staff.trim();
            note.notes = note.notes.trim();
            note.isHovered = false;
          });
          this.notes = notes;
          this.filterNotes();
        },
        complete: () => {
          this.isDataLoaded = true;
        },
        error: (error) => {
          this.notify.error('Failed to load notes', error);
        },
      });
  }

  private filterNotes() {
    this.filteredNotes = this.showDeleted ? this.notes : this.notes.filter((note) => !note.deleted);
    this.cdr.detectChanges();
  }

  formatDate(date: string | null): string {
    return date ? DateTime.fromISO(date).toFormat('dd/MM/yyyy') : 'No Date Provided';
  }

  onOptionChanged(event: any) {
    if (event.value !== undefined) {
      this.filterNotes();
    }
  }

  saveNewNote() {
    if (!this.newNoteText.trim()) {
      alert('Note text cannot be empty!');
      return;
    }

    const newNote: VSiteNotesModel = {
      notes: this.newNoteText,
      staff: 'Current User',
      date: DateTime.now().toISO(),
      important: this.flagAsImportant,
      id: 0,
      siteId: 0,
      staffId: 0,
      deleted: false,
      callRef: this.callRef,
    };

    this.notes.push(newNote);
    this.filterNotes();
    this.clearTextBox();
    this.closeTextEditor();
  }

  clearTextBox() {
    this.newNoteText = '';
    this.flagAsImportant = false;
  }

  openTextEditor() {
    this.newNoteText = '';
    this.isTextEditorPopupVisible = true;
  }

  closeTextEditor() {
    this.isTextEditorPopupVisible = false;
  }

  closePopup() {
    this.isMainPopupVisible = false;
    this.onClose.emit();
  }

  deleteNote(note: VSiteNotesModel) {
    note.deleted = true;
    this.filterNotes();
  }

  editNote(note: VSiteNotesModel) {
    this.newNoteText = note.notes;
    this.flagAsImportant = note.important || false;
    this.openTextEditor();
  }

  onNoteTextChange(newText: string) {
    this.newNoteText = newText;
  }
}
