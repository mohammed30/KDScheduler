// admin-site-notes.component.ts
import { ChangeDetectorRef, Component, EventEmitter, Input, Output ,OnInit} from '@angular/core';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { VSiteNotesModel } from '@app/main/schedule/models/vsite-notes-model';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { DomSanitizer , SafeHtml} from '@node_modules/@angular/platform-browser';
import { finalize, take } from 'rxjs';
import { DateTime } from 'luxon';
import { confirm } from 'devextreme/ui/dialog';
import { calloffUpdateModel } from '../../models/calloff-model';

@Component({
  selector: 'app-admin-site-notes',
  templateUrl: './admin-site-notes.component.html',
  styleUrls: ['./admin-site-notes.component.css']
})
export class AdminSiteNotesComponent implements OnInit {
   @Input() isPopupVisible: boolean;
   @Input() IsAdminSiteNote:boolean;
    @Output() onClose = new EventEmitter<boolean>();
    @Input() isMainPopupVisible = true;
    @Input() callRef!: number;
    @Input() siteId: string;
    @Input() callOffData: calloffUpdateModel;
    isAdminSiteNotesPopupVisible : boolean = true;

  // isPopupVisible: boolean = false;
  noteContent: string = '';

  // notes: { content: string; deleted: boolean; author: string; date: string }[] = [];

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
    debugger;
    this.loadNotes(this.siteId);
    var  t  = this.IsAdminSiteNote;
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
  toggleDeleted(): void {
    this.showDeleted = !this.showDeleted;
  }

  private loadNotes(sietId :string ) {
    debugger;
    
    this.isDataLoaded = false;
    if (this.IsAdminSiteNote === true)
      {
    this._schedulerQueryService
      .getSiteNotes(sietId)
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
          this._schedulerCommandService.showMessageInPopup('Failed to load notes', MessagesTypes.error);
        },
      });
    }
    else{
      this._schedulerQueryService
      .getVSiteNotes(64447)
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
          this._schedulerCommandService.showMessageInPopup('Failed to load notes', MessagesTypes.error);
        },
      });
    }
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
       this._schedulerCommandService.showMessageInPopup('Note text cannot be empty!', MessagesTypes.error);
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
      .addNewNoteToCalloff(this.callRef, this.newNoteText, this.flagAsImportant)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this._schedulerCommandService.showMessageInPopup('New note added successfully!', MessagesTypes.success);
          this.reloadAppointments = true;
          this.loadNotes(this.siteId);
          this.isTextEditorPopupVisible = false;
        },
        error: (error) => {
          console.error('Failed to save note', error);
          this._schedulerCommandService.showMessageInPopup('Failed to save note', MessagesTypes.error);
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
           this._schedulerCommandService.showMessageInPopup(
             'Note importance updated successfully!',
             MessagesTypes.success,
           );
           this.loadNotes(this.siteId);
           this.isTextEditorPopupVisible = false;
           this.cdr.detectChanges();
         },
         error: (error) => {
           if (isImportanceUpdate) note.important = !note.important;
           console.error('Failed to update note importance', error);
           this._schedulerCommandService.showMessageInPopup('Failed to update note importance', MessagesTypes.error);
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
               this._schedulerCommandService.showMessageInPopup('Note deleted successfully!', MessagesTypes.success);
               this.reloadAppointments = true;
               this.loadNotes(this.siteId);
             },
             error: (error) => {
               console.error('Failed to delete note', error);
               this._schedulerCommandService.showMessageInPopup('Failed to delete note', MessagesTypes.error);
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
     this.isMainPopupVisible = false;
     this.onClose.emit(this.reloadAppointments);
   }
 }
 