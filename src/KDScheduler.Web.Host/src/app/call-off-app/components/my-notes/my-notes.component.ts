import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';
import { TabletServiceProxy } from '@app/tablet/services/tablet.service';

@Component({
  selector: 'app-my-notes',
  templateUrl: './my-notes.component.html',
  styleUrls: ['./my-notes.component.scss'],
  providers: [TabletServiceProxy]
})
export class MyNotesComponent implements OnInit {
  callOffId: string;
  loading = true;
  saving = false;
  error: string = null;
  noteForm: FormGroup;
  notes: any[] = [];
  noteText: string = '';
  height = 90;
  currentNoteId: number = null;

  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService,
    private fb: FormBuilder,
    private tabletService: TabletServiceProxy
  ) {}

  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    console.log('callOffId', this.callOffId);
    this.callOffId ='175';
    this.initForm();
    // if (this.callOffId) {
      this.loadNotes(this.callOffId);
    // }
  }

  initForm(): void {
    this.noteForm = this.fb.group({
      noteText: ['', Validators.required]
    });
  }

  loadNotes(callOffId: string): void {
    this.loading = true;
    this.tabletService.GetTabletMyNotes(callOffId).subscribe({
      next: (response) => {
        const itemsArray = response.body.result.items;
        console.log('itemsArray', itemsArray);  
        this.notes = itemsArray.map(item => ({
          id: item.id,
          text: item.tabletnotes,
        }));
        if (this.notes.length > 0) {
          this.noteText = this.notes[0].text;
          this.currentNoteId = this.notes[0].id;
        }
        console.log('notes', this.notes);
      },
      error: (error) => {
        console.error('Error loading notes:', error);
        this.error = 'Failed to load notes';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  saveNote(): void {
    if (this.noteText && this.noteText.trim()) {
      this.saving = true;
      
      if (this.currentNoteId) {
        // Update existing note
        const updatedNote = {
          id: this.currentNoteId,
          text: this.noteText
         
        };

        // Update in the array
        this.notes = this.notes.map(note => 
          note.id === this.currentNoteId ? updatedNote : note
        );

        // Call the update API
        this.tabletService.UpdateTabletNote(this.callOffId, this.noteText).subscribe({
          next: (response) => {
            console.log('Note updated successfully');
          },
          error: (error) => {
            console.error('Error updating note:', error);
            this.error = 'Failed to update note';
          },
          complete: () => {
            this.saving = false;
          }
        });
      } else {
        // Create new note if none exists
        const newNote = {
          id: Date.now(), // Temporary ID
          text: this.noteText,
          date: new Date(),
          author: 'John Doe'
        };
        this.notes = [newNote];
        this.currentNoteId = newNote.id;
      }
      
      this.saving = false;
    }
  }

  cancelNote(): void {
    // Reset to the original note text if it exists
    if (this.notes.length > 0) {
      this.noteText = this.notes[0].text;
    } else {
      this.noteText = '';
    }
  }

  deleteNote(noteId: number): void {
    this.notes = this.notes.filter(note => note.id !== noteId);
    if (this.notes.length === 0) {
      this.noteText = '';
      this.currentNoteId = null;
    }
  }
} 