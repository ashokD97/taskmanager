import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { LibraryService } from '../../../shared/services/library.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { IComplaint } from './complaints.model';

@Component({
  selector: 'app-complaints',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePickerModule],
  templateUrl: './complaints.component.html',
  styleUrl: './complaints.component.scss',
})
export class ComplaintsComponent implements OnInit {
  activeView: 'user' | 'business' = 'business';
  libraryId: string = '';
  allComplaints: IComplaint[] = [];
  statusOptions = ['Open', 'In Progress', 'Resolved'];
  userIds: any = {};
  // Mock data for User Side
  categories = [
    {
      title: 'Staff Issue',
      icon: 'pi-code',
      description: 'Technical glitches or crashes',
    },
    {
      title: 'Service Issue',
      icon: 'pi-briefcase',
      description: 'Problems with bookings or attendance',
    },
    {
      title: 'Facility Issue',
      icon: 'pi-building',
      description: 'AC, Lighting, or Seating problems',
    },
    {
      title: 'Feedback',
      icon: 'pi-comment',
      description: 'Suggestions or general feedback',
    },
  ];

  constructor(
    private libraryService: LibraryService,
    private localstorageService: LocalstorageService,
  ) {}

  ngOnInit(): void {
    const selectedLibrary: any =
      this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT) || {};
    this.libraryId = selectedLibrary?.entityId;

    if (this.libraryId) {
      this.fetchComplaints();
    }
  }

  fetchComplaints() {
    this.libraryService.getComplaints(this.libraryId).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.allComplaints = res.data;
        }
        if (res.users) {
          res.users.forEach((u: any) => {
            this.userIds[u.id] = u;
          });
        }
      },
      error: (err) => {
        console.error('Error fetching complaints:', err);
      },
    });
  }

  updateStatus(complaint: IComplaint, event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const newStatus = selectElement.value;

    this.libraryService
      .updateComplaintStatus(complaint._id, newStatus)
      .subscribe({
        next: (res: any) => {
          if (res.success && res.data) {
            complaint.status = res.data.status;
            // Optionally add a toast notification here
          }
        },
        error: (err) => {
          console.error('Error updating status:', err);
          // Revert the select element to previous value if failed
          selectElement.value = complaint.status;
        },
      });
  }

  setView(view: 'user' | 'business') {
    this.activeView = view;
  }

  formatDate(dateString: Date): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Open':
        return 'status-open';
      case 'In Progress':
        return 'status-in-progress';
      case 'Resolved':
        return 'status-closed';
      case 'closed':
        return 'status-closed';
      default:
        return '';
    }
  }

  filterStatus: string = 'all';
  searchQuery: string = '';
  dateRange: Date[] | null = null;

  get totalComplaints(): number {
    return this.allComplaints.length;
  }

  get openComplaints(): number {
    return this.allComplaints.filter(
      (c) => c.status === 'Open' || c.status === 'In Progress',
    ).length;
  }

  get resolvedComplaints(): number {
    return this.allComplaints.filter((c) => c.status === 'Resolved').length;
  }

  // --- Insights Getters ---
  get complaintsByType() {
    const typeCounts: { [key: string]: number } = {};
    this.allComplaints.forEach((c) => {
      const type = c.type || 'Other';
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });

    const total = this.allComplaints.length || 1;
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];
    return Object.keys(typeCounts)
      .map((type, index) => ({
        type,
        count: typeCounts[type],
        percentage: Math.round((typeCounts[type] / total) * 100),
        color: colors[index % colors.length],
      }))
      .sort((a, b) => b.count - a.count);
  }

  get complaintsByMonth() {
    const monthCounts: { [key: string]: number } = {};
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    // Initialize last 6 months
    const d = new Date();
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const d2 = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const monthStr = `${months[d2.getMonth()]} ${d2.getFullYear()}`;
      monthCounts[monthStr] = 0;
      last6Months.push(monthStr);
    }

    this.allComplaints.forEach((c) => {
      const date = new Date(c.createdAt);
      const monthStr = `${months[date.getMonth()]} ${date.getFullYear()}`;
      if (monthCounts[monthStr] !== undefined) {
        monthCounts[monthStr]++;
      }
    });

    const maxCount = Math.max(...Object.values(monthCounts), 1);

    return last6Months.map((month) => ({
      month,
      shortMonth: month.split(' ')[0],
      count: monthCounts[month],
      heightPercentage: Math.max(
        Math.round((monthCounts[month] / maxCount) * 100),
        2,
      ), // min 2% height for visibility
    }));
  }
  // ------------------------

  get displayedComplaints(): IComplaint[] {
    let filtered = this.allComplaints;

    if (this.filterStatus !== 'all') {
      filtered = filtered.filter((c) => c.status === this.filterStatus);
    }

    if (this.searchQuery && this.searchQuery.trim() !== '') {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter((c) => {
        const descMatch = c.description?.toLowerCase().includes(query) || false;
        const user = this.userIds[c.userId];
        const nameMatch = user?.name?.toLowerCase().includes(query) || false;
        const phoneMatch = user?.phone?.toLowerCase().includes(query) || false;

        return descMatch || nameMatch || phoneMatch;
      });
    }

    if (this.dateRange && this.dateRange[0] && this.dateRange[1]) {
      const start = new Date(this.dateRange[0]);
      start.setHours(0, 0, 0, 0);
      const end = new Date(this.dateRange[1]);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter((c) => {
        const cDate = new Date(c.createdAt).getTime();
        return cDate >= start.getTime() && cDate <= end.getTime();
      });
    }

    return filtered;
  }

  onFilterChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    this.filterStatus = selectElement.value;
  }

  clearFilters() {
    this.searchQuery = '';
    this.filterStatus = 'all';
    this.dateRange = null;
  }

  exportToCSV() {
    if (this.allComplaints.length === 0) return;

    const headers = [
      'Complaint ID',
      'User ID',
      'Subscription ID',
      'Type',
      'Description',
      'Status',
      'Created At',
    ];
    const csvRows = [];
    csvRows.push(headers.join(','));

    for (const complaint of this.displayedComplaints) {
      const values = [
        complaint._id,
        complaint.userId,
        complaint.subscriptionId,
        complaint.type,
        `"${complaint.description ? complaint.description.replace(/"/g, '""') : ''}"`,
        complaint.status,
        new Date(complaint.createdAt).toISOString(),
      ];
      csvRows.push(values.join(','));
    }

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `complaints_export_${new Date().getTime()}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  formatStatus(status: string): string {
    return status.replace('_', ' ');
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
}
