import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { DrawerModule } from 'primeng/drawer';
import { TextareaModule } from 'primeng/textarea';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { LibraryService } from '../../../shared/services/library.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { DividerModule } from 'primeng/divider';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-all-notes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonModule,
    PanelModule,
    DrawerModule,
    TextareaModule,
    InputTextModule,
    TagModule,
    ConfirmDialogModule,
    ToastModule,
    DividerModule,
    LoaderComponent,
  ],
  templateUrl: './all-notes.component.html',
  styleUrl: './all-notes.component.scss',
  providers: [MessageService, ConfirmationService],
})
export class AllNotesComponent implements OnInit {
  libraryId: string | number = '';
  libraryName: string = '';
  userId: string = '';
  userName: string = '';

  libraryNotes: any[] = [];
  seatNotes: any[] = [];
  subscriptionNotes: any[] = [];

  addEditNoteVisible = false;
  noteContent = '';
  tagName = '';
  noteTitle = '';
  editingNote: any = null;
  currentTarget: 'library' | 'seat' | 'subscription' = 'library';
  currentSeatNumber: number | null = null;
  currentSubscriptionId: number | null = null;

  searchQuery = '';
  activeFilter: 'all' | 'library' | 'seat' | 'subscription' = 'all';

  loading = false;
  subscriptionDetails: any = {};

  constructor(
    private libraryService: LibraryService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private localstorageService: LocalstorageService,
  ) {}

  ngOnInit(): void {
    const selectedLib: any =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) || {};
    // this.libraryId =
    //   (selectedLib && (selectedLib.id || selectedLib)) || this.libraryId;
    this.libraryName = selectedLib?.name || 'Library';

    const user: any =
      this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT) || {};
    this.userId = user?.accountId || user?.user_id || '';
    this.userName = user?.name || user?.username || '';
    this.libraryId = user?.entityId;
    if (this.libraryId) {
      this.fetchAllNotes();
    }
  }

  private normalizeNote(n: any) {
    if (!n) return n;
    const normalized = { ...n } as any;
    normalized.id = normalized.id || normalized._id;
    normalized._id = normalized._id || normalized.id;
    return normalized;
  }

  fetchAllNotes() {
    if (!this.libraryId) return;
    this.loading = true;
    this.libraryService.getSeatNotes(String(this.libraryId)).subscribe(
      (res: any[]) => {
        this.loading = false;
        const all = Array.isArray(res) ? res : [];
        const mapped = all.map((n: any) => this.normalizeNote(n));

        this.libraryNotes = mapped.filter((n: any) => n.target === 'library');
        this.seatNotes = mapped.filter((n: any) => n.target === 'seat');
        this.subscriptionNotes = mapped.filter(
          (n: any) => n.target === 'subscription',
        );

        this.sortNotes();
        const subIds = this.subscriptionNotes.map((s) => s.subscriptionId);
        this.getSubscriptionDetails(subIds);
      },
      () => {
        this.loading = false;
      },
    );
  }

  private sortNotes() {
    const sortFn = (a: any, b: any) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      const dateA = new Date(a.created_at || a.createdAt || 0).getTime();
      const dateB = new Date(b.created_at || b.createdAt || 0).getTime();
      return dateB - dateA;
    };

    this.libraryNotes.sort(sortFn);
    this.seatNotes.sort(sortFn);
    this.subscriptionNotes.sort(sortFn);
  }

  openAddNote(target: 'library' | 'seat' | 'subscription', note?: any) {
    this.currentTarget = target;
    this.editingNote = note || null;

    if (note) {
      this.noteTitle = note.title || '';
      this.noteContent = note.content || '';
      this.tagName = (note.tags && note.tags[0]) || note.tag || '';
      if (target === 'seat') {
        this.currentSeatNumber = note.seatNumber || null;
      } else if (target === 'subscription') {
        this.currentSubscriptionId = note.subscriptionId || null;
      }
    } else {
      this.noteTitle = '';
      this.noteContent = '';
      this.tagName = '';
      this.currentSeatNumber = null;
      this.currentSubscriptionId = null;
    }

    this.addEditNoteVisible = true;
  }

  cancelEdit() {
    this.editingNote = null;
    this.noteTitle = '';
    this.noteContent = '';
    this.tagName = '';
    this.currentSeatNumber = null;
    this.currentSubscriptionId = null;
    this.addEditNoteVisible = false;
  }

  saveNote() {
    if (!this.libraryId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Missing',
        detail: 'Library ID is not set',
        life: 3000,
      });
      return;
    }

    const payload: any = {
      libraryId: this.libraryId,
      target: this.currentTarget,
      title: this.noteTitle,
      content: this.noteContent,
      tag: this.tagName || '',
      userId: this.userId || null,
      userName: this.userName || '',
    };

    if (this.currentTarget === 'seat') {
      payload.seatNumber = this.currentSeatNumber;
      payload.subscriptionId = null;
    } else if (this.currentTarget === 'subscription') {
      payload.subscriptionId = this.currentSubscriptionId;
      payload.seatNumber = null;
    } else {
      payload.seatNumber = null;
      payload.subscriptionId = null;
    }

    if (this.editingNote) {
      payload._id = this.editingNote._id || this.editingNote.id;
    }

    this.loading = true;
    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        this.loading = false;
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
          this.updateNoteInList(noteId, noteToPush);
        } else {
          this.addNoteToList(noteToPush);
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
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Save Failed',
          detail: 'Could not save note',
          life: 3000,
        });
      },
    );
  }

  private updateNoteInList(noteId: any, updatedNote: any, target?: string) {
    const noteTarget = target || updatedNote.target || this.currentTarget;
    const updateInList = (list: any[]) => {
      return list.map((n: any) => {
        const currentId = n._id || n.id;
        if (currentId === noteId) {
          return updatedNote;
        }
        return n;
      });
    };

    if (noteTarget === 'library') {
      this.libraryNotes = updateInList(this.libraryNotes);
    } else if (noteTarget === 'seat') {
      this.seatNotes = updateInList(this.seatNotes);
    } else if (noteTarget === 'subscription') {
      this.subscriptionNotes = updateInList(this.subscriptionNotes);
    }
  }

  private addNoteToList(note: any) {
    if (this.currentTarget === 'library') {
      this.libraryNotes = [...this.libraryNotes, note];
    } else if (this.currentTarget === 'seat') {
      this.seatNotes = [...this.seatNotes, note];
    } else if (this.currentTarget === 'subscription') {
      this.subscriptionNotes = [...this.subscriptionNotes, note];
    }
  }

  deleteNote(note: any, target: 'library' | 'seat' | 'subscription') {
    const noteId = note?._id || note?.id;
    if (!noteId || !this.libraryId) return;

    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this note?',
      accept: () => {
        const payload = { _id: noteId, libraryId: this.libraryId };
        this.loading = true;
        this.libraryService.deleteSeatNote(payload).subscribe(
          () => {
            this.loading = false;
            if (target === 'library') {
              this.libraryNotes = this.libraryNotes.filter(
                (n: any) => (n._id || n.id) !== noteId,
              );
            } else if (target === 'seat') {
              this.seatNotes = this.seatNotes.filter(
                (n: any) => (n._id || n.id) !== noteId,
              );
            } else if (target === 'subscription') {
              this.subscriptionNotes = this.subscriptionNotes.filter(
                (n: any) => (n._id || n.id) !== noteId,
              );
            }
            this.messageService.add({
              severity: 'success',
              summary: 'Deleted',
              detail: 'Note deleted',
              life: 2000,
            });
          },
          () => {
            this.loading = false;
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

  togglePin(note: any, target: 'library' | 'seat' | 'subscription') {
    const noteId = note?._id || note?.id;
    if (!noteId || !this.libraryId) return;
    const newPinned = !Boolean(note.pinned);
    const payload: any = {
      _id: noteId,
      libraryId: this.libraryId,
      title: note.title || 'Note',
      content: note.content || '',
      tag: note.tag || '',
      target: target,
      pinned: newPinned,
    };

    if (target === 'seat') {
      payload.seatNumber = note.seatNumber;
    } else if (target === 'subscription') {
      payload.subscriptionId = note.subscriptionId;
    }

    this.loading = true;
    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        this.loading = false;
        const serverNotes =
          (res && res.notes && Array.isArray(res.notes) && res.notes) ||
          (res && res.note && [res.note]) ||
          (Array.isArray(res) && res) ||
          [];
        const serverNote = serverNotes[0] || null;
        const updatedNote = serverNote
          ? this.normalizeNote(serverNote)
          : { ...(note || {}), pinned: newPinned };

        this.updateNoteInList(noteId, updatedNote, target);
        this.sortNotes();
        this.messageService.add({
          severity: 'success',
          summary: newPinned ? 'Pinned' : 'Unpinned',
          detail: `Note ${newPinned ? 'pinned' : 'unpinned'}`,
          life: 2000,
        });
      },
      () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Action Failed',
          detail: 'Could not update note',
          life: 3000,
        });
      },
    );
  }

  toggleArchive(note: any, target: 'library' | 'seat' | 'subscription') {
    const noteId = note?._id || note?.id;
    if (!noteId || !this.libraryId) return;
    const newArchived = !Boolean(note.archived);
    const payload: any = {
      _id: noteId,
      libraryId: this.libraryId,
      title: note.title || 'Note',
      content: note.content || '',
      tag: note.tag || '',
      target: target,
      archived: newArchived,
    };

    if (target === 'seat') {
      payload.seatNumber = note.seatNumber;
    } else if (target === 'subscription') {
      payload.subscriptionId = note.subscriptionId;
    }

    this.loading = true;
    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        this.loading = false;
        const serverNotes =
          (res && res.notes && Array.isArray(res.notes) && res.notes) ||
          (res && res.note && [res.note]) ||
          (Array.isArray(res) && res) ||
          [];
        const serverNote = serverNotes[0] || null;
        const updatedNote = serverNote
          ? this.normalizeNote(serverNote)
          : { ...(note || {}), archived: newArchived };

        this.updateNoteInList(noteId, updatedNote, target);
        this.sortNotes();
        this.messageService.add({
          severity: 'success',
          summary: newArchived ? 'Archived' : 'Unarchived',
          detail: `Note ${newArchived ? 'archived' : 'unarchived'}`,
          life: 2000,
        });
      },
      () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Action Failed',
          detail: 'Could not update note',
          life: 3000,
        });
      },
    );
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

  get filteredNotes(): any[] {
    let all = [
      ...this.libraryNotes,
      ...this.seatNotes,
      ...this.subscriptionNotes,
    ];

    if (this.activeFilter !== 'all') {
      all = all.filter((n) => n.target === this.activeFilter);
    }

    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      all = all.filter(
        (n) =>
          (n.title && n.title.toLowerCase().includes(q)) ||
          (n.content && n.content.toLowerCase().includes(q)) ||
          (n.tag && n.tag.toLowerCase().includes(q)) ||
          String(n.seatNumber).includes(q) ||
          String(n.subscriptionId).includes(q),
      );
    }

    return all;
  }

  getActiveNotes(notes: any[]): any[] {
    return (notes || []).filter((n: any) => !Boolean(n.archived));
  }

  getArchivedNotes(notes: any[]): any[] {
    return (notes || []).filter((n: any) => Boolean(n.archived));
  }

  getFilteredActiveNotes(): any[] {
    return this.filteredNotes.filter((n) => !n.archived);
  }

  getFilteredArchivedNotes(): any[] {
    return this.filteredNotes.filter((n) => n.archived);
  }

  private getSubscriptionDetails(subscriptionIds: any[]) {
    const payload = {
      library_id: this.libraryId,
      subscriptionIds,
    };
    this.libraryService.getSubscriptionDetails(payload).subscribe((res) => {
      this.subscriptionDetails = {};
      res.forEach((sub: any) => {
        this.subscriptionDetails[sub.id] = sub;
      });
    });
  }

  getSubscription(id: any) {
    return this.subscriptionDetails[id];
  }
}
