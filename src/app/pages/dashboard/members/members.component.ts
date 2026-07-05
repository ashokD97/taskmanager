import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { SelectButtonModule } from 'primeng/selectbutton';
import { AvatarModule } from 'primeng/avatar';
import { PaginatorModule } from 'primeng/paginator';
import { LibraryService } from '../../../shared/services/library.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { MessageService } from 'primeng/api';
import { RouterModule } from '@angular/router';

interface Member {
  id: string;
  name: string;
  phone: string;
  email: string;
  initials: string;
  isActive: boolean;
  lastActiveDate: Date;
  history: any[];
}

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TableModule,
    DialogModule,
    TooltipModule,
    InputTextModule,
    SelectButtonModule,
    AvatarModule,
    PaginatorModule,
    RouterModule,
  ],
  templateUrl: './members.component.html',
  styleUrl: './members.component.scss',
  providers: [MessageService],
})
export class MembersComponent implements OnInit {
  selectedLibrary: any = {};
  members: Member[] = [];
  filteredMembers: Member[] = [];
  paginatedMembers: Member[] = [];
  selectedMember: Member | null = null;
  historyVisible = false;

  loading = false;
  searchQuery = '';
  statusFilter = 'all';

  totalMembers = 0;
  activeMembers = 0;
  inactiveMembers = 0;

  // Pagination
  first: number = 0;
  rows: number = 20;

  constructor(
    private libraryService: LibraryService,
    private localstorageService: LocalstorageService,
    private messageService: MessageService,
  ) {
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) || {};
  }

  ngOnInit(): void {
    this.getMembersData();
  }

  getMembersData() {
    if (!this.selectedLibrary?.id) return;

    this.loading = true;
    this.libraryService
      .getSubscription(this.selectedLibrary.id, false)
      .subscribe({
        next: (res: any[]) => {
          this.processSubscriptions(res);
          this.loading = false;
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to fetch members data',
          });
          this.loading = false;
        },
      });
  }

  processSubscriptions(subscriptions: any[]) {
    const memberMap = new Map<string, any[]>();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    subscriptions.forEach((sub) => {
      const customerId = sub.customer_id;
      if (!memberMap.has(customerId)) {
        memberMap.set(customerId, []);
      }
      memberMap.get(customerId)?.push(sub);
    });

    this.members = Array.from(memberMap.entries()).map(([id, history]) => {
      // Sort history by end date descending
      history.sort(
        (a, b) =>
          this.parseDate(b.order_end_date).getTime() -
          this.parseDate(a.order_end_date).getTime(),
      );

      const latest = history[0];
      const isActive = history.some((sub) => sub.is_active); // Based on API is_active field

      return {
        id,
        name: latest.customer_name,
        phone: latest.customer_phone,
        email: latest.customer_email || 'No email',
        initials: this.getInitials(latest.customer_name),
        isActive: isActive,
        lastActiveDate: this.parseDate(latest.order_end_date),
        history: history.map((h) => ({
          ...h,
          parsedStart: this.parseDate(h.order_start_date),
          parsedEnd: this.parseDate(h.order_end_date),
        })),
      };
    });

    this.totalMembers = this.members.length;
    this.activeMembers = this.members.filter((m) => m.isActive).length;
    this.inactiveMembers = this.totalMembers - this.activeMembers;

    this.applyFilters();
  }

  applyFilters() {
    const query = this.searchQuery?.toLowerCase().trim();

    this.filteredMembers = this.members.filter((m) => {
      const matchesSearch =
        !query ||
        m.name?.toLowerCase().includes(query) ||
        m.phone?.toLowerCase().includes(query);

      const matchesStatus =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && m.isActive) ||
        (this.statusFilter === 'inactive' && !m.isActive);

      return matchesSearch && matchesStatus;
    });

    this.first = 0; // Reset pagination on filter change
    this.updatePaginatedMembers();

    // Auto-select first member in filtered list
    if (this.paginatedMembers.length > 0) {
      this.selectedMember = this.paginatedMembers[0];
    } else {
      this.selectedMember = null;
    }
  }

  updatePaginatedMembers() {
    this.paginatedMembers = this.filteredMembers.slice(
      this.first,
      this.first + this.rows,
    );
  }

  onPageChange(event: any) {
    this.first = event.first;
    this.rows = event.rows;
    this.updatePaginatedMembers();
  }

  selectMember(member: Member) {
    this.selectedMember = member;
  }

  onSearch() {
    this.applyFilters();
  }

  statusChange() {
    this.applyFilters();
  }

  showHistory(member: Member) {
    this.selectedMember = member;
    this.historyVisible = true;
  }

  getInitials(name: string) {
    if (!name) return '';
    const words = name.split(' ');
    return words
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  parseDate(dateInput: any): Date {
    if (dateInput instanceof Date) return new Date(dateInput);
    if (!dateInput) return new Date();
    const dateStr = String(dateInput);
    const dmyMatch = dateStr.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (dmyMatch) {
      return new Date(+dmyMatch[3], +dmyMatch[2] - 1, +dmyMatch[1]);
    }
    const standardDate = new Date(dateStr);
    return isNaN(standardDate.getTime()) ? new Date() : standardDate;
  }

  toAmPm(timeStr: string): string {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    let hour = parseInt(parts[0], 10);
    const minute = parts[1];
    let period = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${String(hour).padStart(2, '0')}:${minute.substring(0, 2)} ${period}`;
  }
}
