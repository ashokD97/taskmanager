import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { DrawerModule } from 'primeng/drawer';
import { TextareaModule } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';
import { ChipModule } from 'primeng/chip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { RouterModule } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';
import { LibraryService } from '../../../shared/services/library.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    PanelModule,
    ButtonModule,
    DrawerModule,
    TextareaModule,
    ChipModule,
    InputTextModule,
    ConfirmDialogModule,
    TagModule,
    TooltipModule,
  ],
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.scss',
  providers: [MessageService, ConfirmationService],
})
export class NotesComponent implements OnInit, OnChanges {
  @Input() userId: string = '';
  @Input() userName: string = '';
  @Input() libraryId: string | number = '';
  @Input() target = 'library';
  @Input() seatNumber?: number | null = null;
  @Input() subscriptionId?: number | null = null;
  placeName = '';
  addEditNoteVisible = false;
  noteContent = '';
  tagName = '';
  noteTitle = '';
  noteTags: any[] = [];

  notes: any[] = [];
  editingNote: any = null;

  get activeNotes(): any[] {
    return (this.notes || []).filter((n: any) => !Boolean(n.archived));
  }

  get archivedNotes(): any[] {
    return (this.notes || []).filter((n: any) => Boolean(n.archived));
  }

  constructor(
    private libraryService: LibraryService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private localstorageService: LocalstorageService,
  ) {}

  ngOnInit(): void {
    this.target = 'library';

    if (!this.libraryId) {
      const selectedLib: any =
        this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT) || {};
      // this.libraryId =
      //   (selectedLib && (selectedLib.id || selectedLib)) || this.libraryId;
      this.libraryId = selectedLib.entityId;
      const user: any =
        this.localstorageService.getItem(LSCONST.USER_DATA) || {};
      if (!this.userId) this.userId = user?.id || user?.user_id || this.userId;
      if (!this.userName)
        this.userName = user?.name || user?.username || this.userName;

      this.placeName = selectedLib.name;
    }

    if (this.libraryId) {
      this.fetchNotes();
    }
  }

  ngOnChanges(): void {
    if (this.libraryId) this.fetchNotes();
  }

  private normalizeNote(n: any) {
    if (!n) return n;
    const normalized = { ...n } as any;
    normalized.id = normalized.id || normalized._id;
    normalized._id = normalized._id || normalized.id;
    return normalized;
  }

  private sortNotes() {
    this.notes = (this.notes || []).sort((a: any, b: any) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1; // If same pinned status, sort by date (newest first)
      const dateA = new Date(a.created_at || a.createdAt || 0).getTime();
      const dateB = new Date(b.created_at || b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }

  fetchNotes() {
    if (!this.libraryId) return;
    console.log(this.libraryId);
    this.libraryService.getSeatNotes(String(this.libraryId)).subscribe(
      (res: any[]) => {
        const all = Array.isArray(res) ? res : [];
        const mapped = all.map((n: any) => this.normalizeNote(n));

        this.notes = mapped.filter((n: any) => n.target === 'library');

        this.sortNotes();
      },
      () => {},
    );
  }

  saveNote() {
    if (!this.libraryId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Missing',
        detail: 'Library ID is not set',
        life: 3000,
      });
      console.error('Cannot save note: libraryId is missing');
      return;
    }

    const payload: any = {
      libraryId: this.libraryId,
      seatNumber: null,
      target: 'library',
      subscriptionId: null,
      title: this.noteTitle,
      content: this.noteContent,
      tag: this.tagName || '',
      userId: this.userId || null,
      userName: this.userName || '',
    };

    if (this.editingNote) {
      payload._id = this.editingNote._id || this.editingNote.id;
    }

    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        const serverNotes =
          (res && res.notes && Array.isArray(res.notes) && res.notes) ||
          (res && res.note && [res.note]) ||
          (Array.isArray(res) && res) ||
          [];
        const serverNote = serverNotes[0] || null;
        const noteToPush = serverNote
          ? this.normalizeNote(serverNote)
          : this.normalizeNote({
              ...payload,
              createdAt: new Date().toISOString(),
            });

        const wasEditing = !!this.editingNote;
        const noteId = wasEditing
          ? this.editingNote._id || this.editingNote.id
          : null;

        if (wasEditing && noteId) {
          this.notes = (this.notes || []).map((n: any) => {
            const currentId = n._id || n.id;
            if (currentId === noteId) {
              return noteToPush;
            }
            return n;
          });
        } else {
          if (this.target === 'library') {
            this.notes = [...(this.notes || []), noteToPush];
          } else if (this.target === 'seat') {
            if (noteToPush.seatNumber === this.seatNumber)
              this.notes = [...(this.notes || []), noteToPush];
          } else if (this.target === 'subscription') {
            if (noteToPush.subscriptionId === this.subscriptionId)
              this.notes = [...(this.notes || []), noteToPush];
          }
        }

        this.noteTitle = '';
        this.noteContent = '';
        this.tagName = '';
        this.addEditNoteVisible = false;
        this.editingNote = null;
        this.sortNotes();

        this.messageService.add({
          severity: 'success',
          summary: wasEditing ? 'Updated' : 'Saved',
          detail: wasEditing ? 'Note updated' : 'Note saved',
          life: 2000,
        });
      },
      (err: any) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Save Failed',
          detail: 'Could not save note',
          life: 3000,
        });
      },
    );
  }

  openAddNote() {
    this.editingNote = null;
    this.noteTitle = '';
    this.noteContent = '';
    this.tagName = '';
    this.noteTags = [];
    this.addEditNoteVisible = true;
  }

  startEdit(note: any) {
    this.editingNote = note;
    this.noteTitle = note.title || '';
    this.noteContent = note.content || '';
    this.tagName = (note.tags && note.tags[0]) || note.tag || '';
    this.addEditNoteVisible = true;
  }

  cancelEdit() {
    this.editingNote = null;
    this.noteTitle = '';
    this.noteContent = '';
    this.tagName = '';
    this.noteTags = [];
    this.addEditNoteVisible = false;
  }

  deleteNote(note: any) {
    const noteId = note?._id || note?.id;
    if (!noteId || !this.libraryId) return;

    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this note?',
      accept: () => {
        const payload = { _id: noteId, libraryId: this.libraryId };
        this.libraryService.deleteSeatNote(payload).subscribe(
          () => {
            this.notes = (this.notes || []).filter(
              (n: any) => (n._id || n.id) !== noteId,
            );
            this.messageService.add({
              severity: 'success',
              summary: 'Deleted',
              detail: 'Note deleted',
              life: 2000,
            });
          },
          () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Delete Failed',
              detail: 'Could not delete note',
              life: 3000,
            });
          },
        );
      },
    });
  }

  togglePin(note: any) {
    const noteId = note?._id || note?.id;
    if (!noteId || !this.libraryId) return;
    const newPinned = !Boolean(note.pinned);
    const payload: any = {
      _id: noteId,
      libraryId: this.libraryId,
      title: note.title || 'Library Note',
      content: note.content || '',
      tag: note.tag || '',
      target: 'library',
      pinned: newPinned,
    };
    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        const serverNotes =
          (res && res.notes && Array.isArray(res.notes) && res.notes) ||
          (res && res.note && [res.note]) ||
          (Array.isArray(res) && res) ||
          [];
        const serverNote = serverNotes[0] || null;
        const updatedNote = serverNote
          ? this.normalizeNote(serverNote)
          : { ...(note || {}), pinned: newPinned };
        this.notes = (this.notes || []).map((n: any) =>
          (n._id || n.id) === (updatedNote._id || updatedNote.id)
            ? updatedNote
            : n,
        );
        this.sortNotes();
        this.messageService.add({
          severity: 'success',
          summary: newPinned ? 'Pinned' : 'Unpinned',
          detail: `Note ${newPinned ? 'pinned' : 'unpinned'}`,
          life: 2000,
        });
      },
      () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Action Failed',
          detail: 'Could not update note',
          life: 3000,
        });
      },
    );
  }

  toggleArchive(note: any) {
    const noteId = note?._id || note?.id;
    if (!noteId || !this.libraryId) return;
    const newArchived = !Boolean(note.archived);
    const payload: any = {
      _id: noteId,
      libraryId: this.libraryId,
      title: note.title || 'Library Note',
      content: note.content || '',
      tag: note.tag || '',
      target: 'library',
      archived: newArchived,
    };
    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        const serverNotes =
          (res && res.notes && Array.isArray(res.notes) && res.notes) ||
          (res && res.note && [res.note]) ||
          (Array.isArray(res) && res) ||
          [];
        const serverNote = serverNotes[0] || null;
        const updatedNote = serverNote
          ? this.normalizeNote(serverNote)
          : { ...(note || {}), archived: newArchived };
        this.notes = (this.notes || []).map((n: any) =>
          (n._id || n.id) === (updatedNote._id || updatedNote.id)
            ? updatedNote
            : n,
        );
        this.sortNotes();
        this.messageService.add({
          severity: 'success',
          summary: newArchived ? 'Archived' : 'Unarchived',
          detail: `Note ${newArchived ? 'archived' : 'unarchived'}`,
          life: 2000,
        });
      },
      () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Action Failed',
          detail: 'Could not update note',
          life: 3000,
        });
      },
    );
  }

  addTag() {
    this.noteTags.push(this.tagName);
    this.tagName = '';
  }

  convertToIST(dateStr: string | null | undefined): string {
    if (!dateStr) return 'No date';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Invalid date';

      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      };
      return new Intl.DateTimeFormat('en-IN', options).format(date);
    } catch {
      return 'Invalid date';
    }
  }
}
