import { Component, Input } from '@angular/core';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { SelectorModalComponent } from '../../../shared/components/selector-modal/selector-modal.component';
import { DEFAULT_TIME_RANGE } from '../../../shared/constants/app.constant';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { ReviewService } from '../../../shared/services/review.service';
import { RatingModule } from 'primeng/rating';
import { AvatarModule } from 'primeng/avatar';
import { FormsModule } from '@angular/forms';
import { OnInit } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { CarouselModule } from 'primeng/carousel';
import { ButtonModule } from 'primeng/button';
import { AttendanceService } from '../../../shared/services/attendance.service';

interface FloatingDot {
  left: string;
  top: string;
  animationDelay: string;
  animationDuration: string;
}

@Component({
  selector: 'app-hero-banner',
  imports: [
    SelectorModalComponent,
    CommonModule,
    RouterModule,
    RatingModule,
    AvatarModule,
    FormsModule,
    DialogModule,
    CarouselModule,
    ButtonModule,
  ],
  templateUrl: './hero-banner.component.html',
  styleUrl: './hero-banner.component.scss',
})
export class HeroBannerComponent implements OnInit {
  @Input() name = '';
  @Input() activeSubscriptionCount = 0;
  @Input() paymentAnalytics: any = {};
  @Input() unreservedSubscriptionCount = 0;
  @Input() subscriptionsExpiring: any[] = [];
  @Input() loading = false;
  dots: FloatingDot[] = Array.from({ length: 6 }).map(() => ({
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    animationDelay: `${Math.random() * 2}s`,
    animationDuration: `${3 + Math.random() * 2}s`,
  }));
  businesses: any = [];
  selectedLibraryId = '';

  modalVisible = false;
  whatsNewModalVisible = false;
  whatsNewItems = [
    {
      title: 'Rating & Review',
      description:
        'Access ratings and reviews of your library directly from the dashboard.',
      image:
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600',
    },
    {
      title: 'Recent Check-In',
      description:
        'Quick view of your most recent check-ins for real time view.',
      image:
        'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=600',
    },
    {
      title: 'Seating Layout',
      description:
        '3-D View of your library seating layout similar to what is seen to students on App.',
      image:
        'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80&w=600',
    },
    {
      title: 'Attendance Enhancement',
      description:
        'Now get a real time View of Unauthorized QR scans to get entry but blocked by the system.',
      image:
        'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80&w=600',
    },
  ];
  reviews: any[] = [];
  overallRating: number = 0;
  totalReviews: number = 0;
  deviceData: any = null;
  recentCheckIns: any[] = [];
  attendanceLoading = false;
  isLive = false;

  constructor(
    private authService: AuthenticationService,
    private localstorageService: LocalstorageService,
    private reviewService: ReviewService,
    private attendanceService: AttendanceService,
  ) {
    this.businesses = this.localstorageService.getItem(LSCONST.ACCOUNTS);
    const selectedLib: any = this.localstorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    this.selectedLibraryId = selectedLib?.entityId;
    this.isLive = selectedLib.published ? true : false;
  }
  ngOnInit() {
    this.getReviews();
    this.getDeviceStatus();
  }

  private parseDateString(dateStr: string): Date {
    if (!dateStr) return new Date(0);
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      // Assuming DD/MM/YYYY
      return new Date(+parts[2], +parts[1] - 1, +parts[0]);
    }
    return new Date(dateStr);
  }

  formatReviewDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = this.parseDateString(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  private getReviews() {
    this.reviewService
      .getLibraryReviews(this.selectedLibraryId)
      .subscribe((res: any[]) => {
        this.totalReviews = (res || []).length;
        if (this.totalReviews > 0) {
          const sum = res.reduce((acc, r) => {
            const rat = parseFloat(r.rating);
            return acc + (isNaN(rat) ? 0 : rat);
          }, 0);
          this.overallRating = Number((sum / this.totalReviews).toFixed(1));
        } else {
          this.overallRating = 0;
        }

        const sorted = (res || []).sort((a, b) => {
          return (
            this.parseDateString(b.date).getTime() -
            this.parseDateString(a.date).getTime()
          );
        });
        this.reviews = sorted.slice(0, 3).map((r) => ({
          ...r,
          formattedDate: this.formatReviewDate(r.date),
        }));
      });
  }
  private getDeviceStatus() {
    this.attendanceLoading = true;
    this.attendanceService.getDeviceStatus(this.selectedLibraryId).subscribe(
      (res: any) => {
        this.deviceData = res[0] || null;
        if (this.deviceData?.deviceId) {
          this.getRecentCheckIns();
        } else {
          this.attendanceLoading = false;
        }
      },
      (error) => {
        this.attendanceLoading = false;
      },
    );
  }

  private getRecentCheckIns() {
    const selectedDate = new Date();
    selectedDate.setHours(0, 0, 0, 0);
    selectedDate.setTime(
      selectedDate.getTime() -
        selectedDate.getTimezoneOffset() * 60000 +
        5.5 * 60 * 60 * 1000,
    );
    const isoDate = selectedDate.toISOString();

    this.attendanceService
      .getCheckInData({ libraryId: this.selectedLibraryId, date: isoDate })
      .subscribe(
        (res: any) => {
          this.attendanceLoading = false;
          const scans = res.scans || [];
          const userData = res.userData || [];
          const userMap = new Map();
          userData.forEach((user: any) => {
            const id = user.customer_id || user.id;
            if (id) {
              userMap.set(id.toString(), user);
            }
          });

          this.recentCheckIns = scans
            .reverse()
            .slice(0, 5)
            .map((scan: any) => {
              const userId = scan.userId || scan.userid;
              const user = userMap.get(userId?.toString());
              return {
                ...scan,
                userName: user?.name || user?.customer_name || 'Unknown',
                userPhone: user?.phone || user?.customer_phone || '',
              };
            });
        },
        (error) => {
          this.attendanceLoading = false;
        },
      );
  }

  formatAttendanceTime(ts: string): string {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  get userRole() {
    return this.authService.getUserRole();
  }

  get isAdmin() {
    return this.authService.isAdmin;
  }

  get TimeRange() {
    return DEFAULT_TIME_RANGE[this.userRole] || 1;
  }

  subtractOneDay(endDate: string | Date): Date {
    let d: Date;
    if (typeof endDate === 'string') {
      const match = endDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

      if (match) d = new Date(+match[3], +match[2] - 1, +match[1]);
      else d = new Date(endDate);
    } else d = new Date(endDate);

    d.setDate(d.getDate() - 1);
    return d;
  }

  get monthName(): string {
    return new Date().toLocaleString('en-IN', { month: 'long' });
  }

  selectionChanged(event: any) {
    this.localstorageService.setItem(LSCONST.SELECTED_ACCOUNT, event);
    if (event.type == 'LIBRARY') {
      this.localstorageService.setItem(LSCONST.SELECTED_LIB, {
        ...event,
        library_id: event.entityId,
        id: event.entityId,
      });
    }

    this.modalVisible = false;
    location.reload();
  }
}
