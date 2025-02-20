import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
// import { schedulerQueryService } from '../../services/scheduler-query.service';
// import { VSiteNotesModel } from '../../models/vsite-notes-model';
import { finalize, take } from 'rxjs';
import { confirm } from 'devextreme/ui/dialog';
import { DateTime } from 'luxon';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { VSiteNotesModel } from '@app/main/schedule/models/vsite-notes-model';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
// import { schedulerCommandService } from '../../services/scheduler-command.service';
// import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';

@Component({
  selector: 'app-admin-calloff-notes',
  templateUrl: './admin-calloff-notes.component.html',
  styleUrls: ['./admin-calloff-notes.component.css'],
})
export class AdminCalloffNotesComponent implements OnInit {
  @Input() callRef!: number;
  @Input() isAuditLogPopupVisiblepopup = true;
  @Output() onClose = new EventEmitter<boolean>();

  showDeleted = false;
  isDataLoaded = false;
  flagAsImportant = false;
  reloadAppointments = false;
  newNoteText: string = '';
  isTextEditorPopupVisible = false;
  notes: VSiteNotesModel[] = [];
  filteredNotes: VSiteNotesModel[] = [];
  currentEditedNote: VSiteNotesModel | null = null;

  constructor(
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private _schedulerQueryService: schedulerQueryService,
    private _schedulerCommandService: schedulerCommandService,
  ) {}

  addButtonOptions = this.createButtonOptions(
    'Add',
    'success',
    'plus',
    () => ((this.isTextEditorPopupVisible = true), this.clearTextBox()),
  );
  closeButtonOptions = this.createButtonOptions('Close', 'danger', 'close', () => this.closePopup(), 'outlined');
  saveButtonOptions = this.createButtonOptions('Save', 'success', 'save', () => this.saveNewNote());
  cancelButtonOptions = this.createButtonOptions('Cancel', 'danger', 'close', () => this.closeTextEditor(), 'outlined');

  ngOnInit() {
    this.loadNotes();
  }

  sanitizeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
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
    this._schedulerQueryService
      .getVSiteNotes(this.callRef)
      .pipe(
        take(1),
        finalize(() => (this.isDataLoaded = true)),
      )
      .subscribe({
        next: (notes) => {
          this.notes = notes;
          this.filterNotes();
        },
        error: (error) => {
          console.error('Failed to load notes', error);
          this._schedulerCommandService.ShowMessage('Failed to load notes', MessagesTypes.error);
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

  toggleImportance(note: any): void {
    note.important = !note.important;
    this.updateNote(note, true);
  }

  saveNewNote() {
    if (!this.newNoteText.trim()) {
      this._schedulerCommandService.ShowMessage('Note text cannot be empty!', MessagesTypes.error);
      return;
    }

    if (this.currentEditedNote) {
      this.currentEditedNote.notes = this.newNoteText;
      this.currentEditedNote.important = this.flagAsImportant;
      this.updateNote(this.currentEditedNote);
    } else this.addNewNote();
  }

  private addNewNote() {
    this._schedulerCommandService
      .addNewNoteToCallOff(this.callRef, this.newNoteText, this.flagAsImportant)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this._schedulerCommandService.ShowMessage('New note added successfully!', MessagesTypes.success);
          this.reloadAppointments = true;
          this.loadNotes();
          this.isTextEditorPopupVisible = false;
        },
        error: (error) => {
          console.error('Failed to save note', error);
          this._schedulerCommandService.ShowMessage('Failed to save note', MessagesTypes.error);
        },
        complete: () => {
          this.clearTextBox();
          this.closeTextEditor();
        },
      });
  }

  private updateNote(note: VSiteNotesModel, isImportanceUpdate = false) {
    this._schedulerCommandService
      .updateSiteNote(note.id, note.notes, note.important)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this._schedulerCommandService.ShowMessage('Note importance updated successfully!', MessagesTypes.success);
          this.loadNotes();
          this.isTextEditorPopupVisible = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          if (isImportanceUpdate) note.important = !note.important;
          console.error('Failed to update note importance', error);
          this._schedulerCommandService.ShowMessage('Failed to update note importance', MessagesTypes.error);
          this.cdr.detectChanges();
        },
      });
  }

  deleteNote(note: VSiteNotesModel) {
    const confirmDialog = confirm('Are you sure you want to delete this note?', 'Delete Note');
    confirmDialog.then((dialogResult) => {
      if (dialogResult) {
        this._schedulerCommandService
          .deleteSiteNoteById(note.id, this.callRef)
          .pipe(take(1))
          .subscribe({
            next: () => {
              this._schedulerCommandService.ShowMessage('Note deleted successfully!', MessagesTypes.success);
              this.reloadAppointments = true;
              this.loadNotes();
            },
            error: (error) => {
              console.error('Failed to delete note', error);
              this._schedulerCommandService.ShowMessage('Failed to delete note', MessagesTypes.error);
            },
          });
      }
    });
  }

  editNote(note: VSiteNotesModel) {
    this.currentEditedNote = note;
    this.newNoteText = note.notes;
    this.flagAsImportant = note.important || false;
    this.isTextEditorPopupVisible = true;
  }

  onNoteTextChange(newText: string) {
    this.newNoteText = newText;
  }

  clearTextBox() {
    this.newNoteText = '';
    this.flagAsImportant = false;
  }

  closeTextEditor() {
    this.isTextEditorPopupVisible = false;
    this.clearTextBox();
    this.currentEditedNote = null;
  }

  closePopup() {
    this.isAuditLogPopupVisiblepopup = false;
    this.onClose.emit(this.reloadAppointments);
  }
}
