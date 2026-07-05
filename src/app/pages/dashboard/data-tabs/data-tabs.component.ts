import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TabsModule } from 'primeng/tabs';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { DataViewModule } from 'primeng/dataview';
import { PanelModule } from 'primeng/panel';
import { SelectModule } from 'primeng/select';
import { MenuItem, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ToastModule } from 'primeng/toast';
import { LibraryService } from '../../../shared/services/library.service';
import {
  IColumn,
  ISubscription,
  ISubscriptionExpiring,
} from '../../../shared/constants/interface';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { DoughnutChartComponent } from '../../../shared/components/doughnut-chart/doughnut-chart.component';
import { TooltipModule } from 'primeng/tooltip';
import { UserService } from '../../../shared/services/user.service';
import { NotificationType } from '../../../shared/constants/notification.constant';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { DEFAULT_TIME_RANGE } from '../../../shared/constants/app.constant';
import { UserRole } from '../../../shared/constants/roles';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
@Component({
  selector: 'app-data-tabs',
  imports: [
    TableModule,
    TabsModule,
    CommonModule,
    PaginatorModule,
    ScrollPanelModule,
    DataViewModule,
    PanelModule,
    SelectModule,
    ButtonModule,
    FormsModule,
    ToastModule,
    DoughnutChartComponent,
    TooltipModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
  ],
  templateUrl: './data-tabs.component.html',
  styleUrl: './data-tabs.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [MessageService],
})
export class DataTabsComponent implements OnInit {
  tabs: { title: string; value: string; content: string }[] = [];

  subscriptions: ISubscription[] = [];
  subscriptionsData: ISubscription[] = [];
  subscriptionsExpiring: ISubscriptionExpiring[] = [];
  subscriptionsExpiringData: ISubscriptionExpiring[] = [];
  items: MenuItem[] | undefined;
  firstSubs: number = 0;
  rowsSubs: number = 10;
  firstExp: number = 0;
  rowsExp: number = 10;
  activeSubscriptions: string = '0';
  value: string = 'active';
  selectedLibrary: any = {};
  expiringValue: string = 'Within 3 Days';
  recentlyExpired: any[] = [];
  allRecentlyExpired: any[] = [];
  renewChartDataset: any = {};
  searchSubscriptionsValue = '';
  searchExpiredValue = '';
  @Input() oldLayout = false;

  subscripptionCols: IColumn[] = [
    { field: 'customer_name', header: 'Name' },
    { field: 'library_seat', header: 'Seat' },
    { field: 'order_start_date', header: 'Start Date' },
    { field: 'order_end_date', header: 'End Date' },
    { field: 'library_start_time', header: 'Slot Start' },
    { field: 'library_end_time', header: 'Slot End' },
    // { field: 'customer_email', header: 'Email' },
    { field: 'customer_phone', header: 'Phone' },
  ];
  subscriptionExpiringCols: IColumn[] = [
    { field: 'library_seat', header: 'Seat' },
    { field: 'customer_name', header: 'Name' },
    // { field: 'order_start_date', header: 'Start Date' },
    { field: 'order_end_date', header: 'End Date' },
    // { field: 'customer_phone', header: 'Phone' },
    // { field: 'action', header: 'Action' },
  ];
  subscriptionExpiredCols: IColumn[] = [
    { field: 'library_seat', header: 'Seat' },
    { field: 'customer_name', header: 'Name' },
    { field: 'order_start_date', header: 'Start Date' },
    { field: 'order_end_date', header: 'End Date' },
    { field: 'customer_phone', header: 'Phone' },
    // { field: 'action', header: 'Action' },
  ];
  @Output() activeSubscriptionCount: EventEmitter<number> =
    new EventEmitter<number>();

  @Output() unreservedSubscriptionCount: EventEmitter<number> =
    new EventEmitter<number>();

  @Output() lastMonthSubscriptionCount: EventEmitter<number> =
    new EventEmitter<number>();

  @Output() totalCustomersCount: EventEmitter<number> =
    new EventEmitter<number>();

  @Output() seatsOccupied: EventEmitter<number> = new EventEmitter<number>();

  @Output() subscriptionsExpiringEvent: EventEmitter<any[]> = new EventEmitter<
    any[]
  >();

  @Input() set customRegistrationData(value: any[]) {
    if (value?.length) {
      setTimeout(() => {
        if (this.selectedLibrary.custom_registration_number) {
          this.subscripptionCols.unshift(
            { field: 'custom_registration_id', header: 'Reg No.' },
            { field: 'custom_slip_id', header: 'Slip No.' },
          );
        }
        this.subscriptions = this.subscriptions.map((order: any) => {
          const reg = value.find((r: any) => r.subscription_id === order.id);

          return reg ? { ...order, ...reg } : order;
        });
      }, 2000);
    }
  }

  constructor(
    private libraryService: LibraryService,
    private localstorageService: LocalstorageService,
    private userService: UserService,
    private messageService: MessageService,
    private authService: AuthenticationService,
  ) {
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT) || {};
  }

  ngOnInit() {
    this.tabs = [
      { title: 'Subscriptions', value: '0', content: 'Tab 1 Content' },
      { title: 'Recently Expired', value: '2', content: 'Tab 3 Content' },
    ];

    this.libraryService
      .getSubscription(this.selectedLibrary.entityId) // in future change second param
      .subscribe((response) => {
        this.subscriptionsData = response;
        this.getLastMonthSubscriptionCount();
        this.updateSubscriptionType({ value: 'active' });
        this.getRecentlyExpired();
        this.updateSybscriptionsExpiringType('Within 3 Days');
      });
  }

  onPageChangeSubs(event: PaginatorState) {
    this.firstSubs = event.first ?? 0;
    this.rowsSubs = event.rows ?? 10;
  }

  onPageChangeExp(event: PaginatorState) {
    this.firstExp = event.first ?? 0;
    this.rowsExp = event.rows ?? 10;
  }

  updateSubscriptionType(event: any) {
    this.firstSubs = 0;
    this.firstExp = 0;

    if (event.value === 'all') {
      this.subscriptions = this.subscriptionsData;
    } else if (event.value === 'active') {
      this.subscriptions = this.subscriptionsData.filter(
        (subscription) => subscription.is_active,
      );
      this.activeSubscriptionCount.emit(this.subscriptions.length);
      this.totalCustomersCount.emit(this.subscriptionsData.length);
      this.unreservedSubscriptionCount.emit(
        this.subscriptions.filter((s) => !s.library_seat && s.is_active).length,
      );
      const seen = new Set<string>();
      const uniqueSeats = this.subscriptions.filter((seat) => {
        if (seat.library_seat) {
          const key = seat.library_seat.toString();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        }
        return false;
      });
      this.seatsOccupied.emit(uniqueSeats.length);
    }
  }

  updateSybscriptionsExpiringType(duration: string) {
    this.firstSubs = 0;
    this.firstExp = 0;
    this.expiringValue = duration;
    switch (duration) {
      // case 'Today':
      //   this.subscriptionsExpiring = this.subscriptionsExpiringData.filter(
      //     (payment) => payment.expiring_today === true
      //   );

      //   break;

      case 'Within 3 Days':
        this.subscriptions.forEach((sub) => {
          if (sub.is_active) {
            const endDate = new Date(sub.order_end_date),
              now = new Date();

            now.setHours(0, 0, 0, 0);

            const threeDaysLater = new Date(
                now.getTime() + 3 * 24 * 60 * 60 * 1000,
              ),
              existingData = this.subscriptionsExpiring.find(
                (s) => s.id === sub.id,
              ),
              olderDate = new Date(existingData?.order_end_date || '');

            if (
              existingData &&
              olderDate < endDate &&
              endDate > threeDaysLater
            ) {
              this.subscriptionsExpiring.splice(
                this.subscriptionsExpiring.indexOf(existingData),
                1,
              );
            }

            if (
              existingData &&
              olderDate < endDate &&
              endDate <= threeDaysLater
            ) {
              this.subscriptionsExpiring.splice(
                this.subscriptionsExpiring.indexOf(existingData),
                1,
              );

              this.subscriptionsExpiring.push({
                customer_name: sub.customer_name,
                library_seat: sub.library_seat,
                id: sub.id,
                order_end_date: endDate.toLocaleDateString('en-GB'),
              });
            }

            if (endDate && endDate >= now && endDate <= threeDaysLater) {
              if (!existingData) {
                this.subscriptionsExpiring.push({
                  customer_name: sub.customer_name,
                  customer_phone: sub.customer_phone,
                  library_seat: sub.library_seat,
                  id: sub.id,
                  order_end_date: endDate.toLocaleDateString('en-GB'),
                });
              }
            }
          }
        });

        this.subscriptionsExpiring.sort((a, b) => {
          const dateA = new Date(a.order_end_date || '').getTime();
          const dateB = new Date(b.order_end_date || '').getTime();
          return dateA - dateB;
        });

        this.subscriptionsExpiringEvent.emit(this.subscriptionsExpiring);

        break;

      default:
        this.subscriptionsExpiring = this.subscriptionsExpiringData;

        break;
    }
  }

  private getLastMonthSubscriptionCount() {
    const count = this.subscriptionsData.filter((sub) => {
      const differenceInDays = this.getDaysDiffByKey(sub.order_start_date);
      return differenceInDays <= 30.0;
    });
    this.lastMonthSubscriptionCount.emit(count.length);
  }

  private getDaysDiffByKey(date: string): number {
    const today = new Date();
    const targetDate = new Date(date);

    // Calculate the difference in milliseconds
    const differenceInMillis = today.getTime() - targetDate.getTime();

    // Convert the difference from milliseconds to days
    return Math.round(differenceInMillis / (1000 * 3600 * 24));
  }

  convertTo12HourFormat(time24: string): string {
    if (!time24) return '';

    const [hours, minutes, seconds] = time24?.split(':').map(Number); // Split the time into hours, minutes, and seconds

    // Determine AM or PM
    const ampm = hours >= 12 ? 'PM' : 'AM';

    // Convert hours to 12-hour format
    let hours12 = hours % 12;
    hours12 = hours12 ? hours12 : 12; // The hour '0' should be '12'

    // Format minutes and seconds to ensure they have two digits
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
    const formattedSeconds = seconds < 10 ? '0' + seconds : seconds;

    // Return the formatted time string
    return `${hours12}:${formattedMinutes} ${ampm}`;
  }

  private getRecentlyExpired() {
    const activeCustomerIds = this.subscriptions.map((s) => s.customer_id);
    let renewed = 0;
    const data = this.subscriptionsData
      .filter((s) => {
        const now = new Date();

        // Convert to IST (Indian Standard Time is UTC+5:30)
        const nowIST = new Date(now.getTime() + 330 * 60 * 1000);

        const utcDate = new Date(s.order_end_date);

        // Convert UTC date to IST
        const istDate = new Date(utcDate.getTime() + 330 * 60 * 1000);

        const timeDiff = nowIST.getTime() - istDate.getTime();
        const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
        if (
          istDate < nowIST &&
          daysDiff <= 30 &&
          activeCustomerIds.includes(s.customer_id)
        ) {
          renewed++;
        }
        return (
          istDate < nowIST &&
          daysDiff <= 30 &&
          !activeCustomerIds.includes(s.customer_id)
        );
      })
      .sort((a, b) => {
        const dateA = new Date(a.order_end_date).getTime();
        const dateB = new Date(b.order_end_date).getTime();
        return dateB - dateA; // Descending order
      });
    this.allRecentlyExpired = this.filterUniqueByKey(data, 'customer_id');
    this.recentlyExpired = this.allRecentlyExpired;
    this.renewChartDataset = {
      labels: ['Renewed', 'Not Renewed'],
      data: [renewed, this.recentlyExpired.length],
    };
  }

  private filterUniqueByKey<T>(items: T[], key: keyof T): T[] {
    const seen = new Set();
    return items.filter((item) => {
      const keyValue = item[key];
      if (seen.has(keyValue)) {
        return false;
      }
      seen.add(keyValue);
      return true;
    });
  }

  tabChange() {
    this.firstSubs = 0;
    this.firstExp = 0;
  }

  sendNotification(data: any) {
    if (data.customer_id) {
      this.userService
        .sendNotification(data.customer_id, NotificationType.REMINDER)
        .subscribe(
          (res) => {
            this.messageService.add({
              severity: 'success',
              summary: 'Reminder Sent',
              detail: 'Reminder sent successfully.',
              life: 3000,
            });
          },
          (err) => {
            console.log(err);
            this.messageService.add({
              severity: 'error',
              summary: 'Unable to send notification',
              detail: err.error?.message || 'Please try again later.',
              life: 3000,
            });
          },
        );
    }
  }

  searchSubscriptions(event: any) {
    this.searchSubscriptionsValue = event.target.value;
    this.subscriptions = this.subscriptionsData.filter(
      // this is only filtering active , remove later
      (subscription) =>
        subscription.is_active &&
        (subscription.customer_name
          .toLowerCase()
          .includes(this.searchSubscriptionsValue.toLowerCase().trim()) ||
          subscription.customer_phone.includes(
            this.searchSubscriptionsValue.toLowerCase().trim(),
          )),
    );
  }

  searchExpired(event: any) {
    this.searchExpiredValue = event.target.value;
    this.recentlyExpired = this.allRecentlyExpired.filter(
      (subscription) =>
        subscription.customer_name
          .toLowerCase()
          .includes(this.searchExpiredValue.toLowerCase().trim()) ||
        subscription.customer_phone.includes(
          this.searchExpiredValue.toLowerCase().trim(),
        ),
    );
  }

  subtractOneDay(endDate: string | Date, startDate?: string | Date): Date {
    let d: Date;

    if (typeof endDate === 'string') {
      const match = endDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

      if (match) d = new Date(+match[3], +match[2] - 1, +match[1]);
      else d = new Date(endDate);
    } else d = new Date(endDate);

    d.setDate(d.getDate() - 1);
    return d;
  }

  get userRole() {
    return this.authService.getUserRole();
  }

  get isAdmin() {
    return (
      this.userRole === UserRole.ADMIN || this.userRole === UserRole.BMSADMIN
    );
  }
}
