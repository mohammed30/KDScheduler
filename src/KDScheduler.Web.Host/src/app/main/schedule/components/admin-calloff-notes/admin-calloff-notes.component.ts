import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { VSiteNotesModel } from '../../models/vsite-notes-model';
import { finalize, take } from 'rxjs';
import { confirm } from 'devextreme/ui/dialog';
import { DateTime } from 'luxon';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';

@Component({
  selector: 'app-admin-calloff-notes',
  templateUrl: './admin-calloff-notes.component.html',
  styleUrls: ['./admin-calloff-notes.component.css'],
})
export class AdminCalloffNotesComponent implements OnInit {
  @Input() callRef!: number;
  @Input() visible = true;
  @Output() onClose = new EventEmitter<{ isCancel: boolean; isAddNote: boolean; isRemoveNote: boolean }>();

  isAddNote = false;
  showDeleted = false;
  showExpired = false;
  isDataLoaded = false;
  isRemoveNote = false;
  flagAsImportant = false;
  newNoteText: string = '';
  expireDate: Date | undefined;
  previousExpireDate: Date | null = null;
  isTextEditorPopupVisible = false;
  notes: VSiteNotesModel[] = [];
  filteredNotes: VSiteNotesModel[] = [];
  currentEditedNote: VSiteNotesModel | null = null;
  tabs: any[] = [
    { name: 'From This Device', value: ['file'] },
    { name: 'From the Web', value: ['url'] },
    { name: 'Both', value: ['file', 'url'] },
  ];
  currentTab: string[];

  constructor(
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private _schedulerUtilities: SchedulerUtilitiesService,
    private _schedulerQueryService: schedulerQueryService,
    private _schedulerCommandService: schedulerCommandService,
  ) {}

  addButtonOptions = this.createButtonOptions('Add', 'success', 'plus', () => this.addNewNoteButton());
  closeButtonOptions = this.createButtonOptions('Close', 'danger', 'close', () => this.closePopup(true), 'outlined');
  saveButtonOptions = this.createButtonOptions('Save', 'success', 'save', () => this.saveNewNote());
  cancelButtonOptions = this.createButtonOptions('Cancel', 'danger', 'close', () => this.closeTextEditor(), 'outlined');

  ngOnInit() {
    this.currentTab = this.tabs[2].value;
    this.loadNotes();
  }

  validateDate = (e: any): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!e.value) return false;

    const selectedDate = new Date(e.value);
    selectedDate.setHours(0, 0, 0, 0);
    const selectedDayGreaterThanToday = selectedDate.getTime() > today.getTime();
    if (!selectedDayGreaterThanToday) this.expireDate = this.previousExpireDate;
    else this.previousExpireDate = this.expireDate;
    return selectedDayGreaterThanToday;
  };

  isNoteExpired(expireDate: Date | undefined | null): boolean {
    if (!expireDate) return false;
    return new Date(expireDate) < new Date();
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

  filterNotes() {
    this.filteredNotes = this.notes.filter((note) => {
      const isDeletedVisible = this.showDeleted || !note.deleted;
      const isExpiredVisible = this.showExpired || !this.isNoteExpired(note.expireDate);

      return isDeletedVisible && isExpiredVisible;
    });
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
    this.updateNote(note);
  }

  savingNewNote = false;
  saveNewNote() {
    if (!this.newNoteText.trim()) {
      this._schedulerUtilities.showErrorMessage('Note text cannot be empty!');
      return;
    }

    if (this.currentEditedNote) {
      this.currentEditedNote.notes = this.newNoteText;
      this.currentEditedNote.important = this.flagAsImportant;
      this.currentEditedNote.expireDate = this.expireDate;
      this.updateNote(this.currentEditedNote);
    } else this.addNewNote();
  }

  private addNewNote() {
    this.savingNewNote = true;
    this._schedulerCommandService
      .addNewNoteToCallOff(this.callRef, this.newNoteText, this.flagAsImportant, this.expireDate)
      .pipe(
        take(1),
        finalize(() => (this.savingNewNote = false)),
      )
      .subscribe({
        next: () => {
          this.loadNotes();
          this.isAddNote = true;
          this._schedulerUtilities.showSuccessMessage('New note added successfully!');
          this.isTextEditorPopupVisible = false;
        },
        error: (error) => {
          console.error('Failed to save note', error);
          this._schedulerUtilities.showErrorMessage('Failed to save note');
        },
        complete: () => {
          this.clearTextBox();
          this.closeTextEditor();
          this.expireDate = null;
          this.previousExpireDate = null;
        },
      });
  }

  private updateNote(note: VSiteNotesModel) {
    this.savingNewNote = true;

    let expireDate = undefined;
    if (note.expireDate) expireDate = new Date(note.expireDate);
    this._schedulerCommandService
      .updateSiteNote(note.id, note.notes, note.important, expireDate)
      .pipe(
        take(1),
        finalize(() => {
          this.expireDate = null;
          this.previousExpireDate = null;
          this.savingNewNote = false;
        }),
      )
      .subscribe({
        next: () => {
          this.loadNotes();
          this._schedulerUtilities.showSuccessMessage('Note updated successfully!');
          this.isTextEditorPopupVisible = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          if (note.important) note.important = !note.important;
          console.error('Failed to update note importance', error);
          this._schedulerUtilities.showErrorMessage('Failed to update note');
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
              this._schedulerUtilities.showSuccessMessage('Note deleted successfully!');
              this.isRemoveNote = true;
              this.loadNotes();
            },
            error: (error) => {
              console.error('Failed to delete note', error);
              this._schedulerUtilities.showErrorMessage('Failed to delete note');
            },
          });
      }
    });
  }

  editNote(note: VSiteNotesModel) {
    this.currentEditedNote = note;
    this.newNoteText = note.notes;
    this.expireDate = note.expireDate;
    this.previousExpireDate = note.expireDate;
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

  closePopup(isCancel: boolean) {
    this.visible = false;
    this.onClose.emit({ isCancel: isCancel, isAddNote: this.isAddNote, isRemoveNote: this.isRemoveNote });
  }

  addNewNoteButton() {
    this.isTextEditorPopupVisible = true;
    this.clearTextBox();
  }
}
