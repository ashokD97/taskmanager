import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Staff, CreateStaffPayload, UpdateStaffPayload } from './staff.model';
import { StaffStatsComponent } from './staff-stats/staff-stats.component';
import { StaffCardComponent } from './staff-card/staff-card.component';
import { StaffDialogComponent } from './staff-dialog/staff-dialog.component';
import { StaffService } from './staff.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    StaffStatsComponent,
    StaffCardComponent,
    StaffDialogComponent,
  ],
  templateUrl: './staff-management.component.html',
  styleUrls: ['./staff-management.component.scss'],
})
export class StaffManagementComponent implements OnInit {
  private staffService = inject(StaffService);
  private localStorageService = inject(LocalstorageService);

  staff = signal<Staff[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  dialogOpen = signal(false);
  deleteDialogOpen = signal(false);

  editingStaff = signal<Staff | null>(null);
  staffToDelete = signal<number | null>(null);

  searchQuery = signal('');
  roleFilter = signal('all');
  statusFilter = signal('all');

  // Get schoolId from localStorage (selected account)
  get schoolId(): number {
    const account: any = this.localStorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    return account?.schoolId || account?.entityId;
  }

  filteredStaff = computed(() =>
    this.staff().filter((s) => {
      const q = this.searchQuery().toLowerCase();

      const matchesSearch =
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.department || '').toLowerCase().includes(q);

      const matchesRole =
        this.roleFilter() === 'all' || s.designation === this.roleFilter();

      const matchesStatus =
        this.statusFilter() === 'all' ||
        (this.statusFilter() === 'active' && s.is_active) ||
        (this.statusFilter() === 'inactive' && !s.is_active);

      return matchesSearch && matchesRole && matchesStatus;
    }),
  );

  ngOnInit() {
    this.loadStaff();
  }

  loadStaff() {
    this.loading.set(true);
    this.error.set(null);

    this.staffService.getStaffList(this.schoolId).subscribe({
      next: (res) => {
        if (res.success) {
          this.staff.set(res.staff);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load staff:', err);
        this.error.set('Failed to load staff list');
        this.loading.set(false);
      },
    });
  }

  addStaff(data: CreateStaffPayload) {
    this.loading.set(true);

    const payload: CreateStaffPayload = {
      ...data,
      schoolId: this.schoolId,
    };

    this.staffService.createStaff(payload).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadStaff(); // Refresh list
          this.dialogOpen.set(false);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to create staff:', err);
        this.error.set('Failed to create staff');
        this.loading.set(false);
      },
    });
  }

  editStaff(data: UpdateStaffPayload) {
    const current = this.editingStaff();
    if (!current) return;

    this.loading.set(true);

    this.staffService.updateStaff(current.id, data).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadStaff(); // Refresh list
          this.editingStaff.set(null);
          this.dialogOpen.set(false);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to update staff:', err);
        this.error.set('Failed to update staff');
        this.loading.set(false);
      },
    });
  }

  openEdit(staff: Staff) {
    this.editingStaff.set(staff);
    this.dialogOpen.set(true);
  }

  openDelete(id: number) {
    this.staffToDelete.set(id);
    this.deleteDialogOpen.set(true);
  }

  confirmDelete() {
    const id = this.staffToDelete();
    if (!id) return;

    this.loading.set(true);

    this.staffService.deleteStaff(id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadStaff(); // Refresh list
        }
        this.deleteDialogOpen.set(false);
        this.staffToDelete.set(null);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to delete staff:', err);
        this.error.set('Failed to delete staff');
        this.loading.set(false);
      },
    });
  }

  clearFilters() {
    this.searchQuery.set('');
    this.roleFilter.set('all');
    this.statusFilter.set('all');
  }

  closeDialog(open: boolean) {
    this.dialogOpen.set(open);
    if (!open) this.editingStaff.set(null);
  }
}
