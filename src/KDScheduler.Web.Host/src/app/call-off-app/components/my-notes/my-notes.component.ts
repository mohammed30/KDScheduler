import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';

@Component({
  selector: 'app-my-notes',
  templateUrl: './my-notes.component.html',
  styleUrls: ['./my-notes.component.scss']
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
  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    this.initForm();
    
    if (this.callOffId) {
      this.loadNotes();
    }
  }

  initForm(): void {
    this.noteForm = this.fb.group({
      noteText: ['', Validators.required]
    });
  }

  loadNotes(): void {
    this.loading = true;
    // Load notes from service
    // For now, set some dummy data
    this.notes = [
      { id: 1, text: 'Checked heating system, all working fine', date: new Date(), author: 'John Doe' },
      { id: 2, text: 'Customer requested additional quote for bathroom work', date: new Date(Date.now() - 86400000), author: 'John Doe' }
    ];
    this.loading = false;
  }

  saveNote(): void {
    if (this.noteText && this.noteText.trim()) {
      this.saving = true;
      
      // Here we would send to the server
      // For now, just add to the local array
      this.notes.unshift({
        id: this.notes.length + 1,
        text: this.noteText,
        date: new Date(),
        author: 'John Doe'
      });
      
      // Reset the text area
      this.noteText = '';
      this.saving = false;
    }
  }

  cancelNote(): void {
    // Clear the text area
    this.noteText = '';
  }

  deleteNote(noteId: number): void {
    // Remove note from the array
    this.notes = this.notes.filter(note => note.id !== noteId);
  }
} 