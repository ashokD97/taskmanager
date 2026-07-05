import { LocalstorageService } from './../../shared/services/localstorage.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DataTabsComponent } from './data-tabs/data-tabs.component';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { Router, RouterModule } from '@angular/router';
import { LSCONST } from '../../shared/constants/localstorage.constant';
import { CommonModule } from '@angular/common';
import { DEFAULT_TIME_RANGE } from '../../shared/constants/app.constant';
import { AuthenticationService } from '../../shared/services/authentication.service';
// import { DoughnutChartComponent } from '../../shared/components/doughnut-chart/doughnut-chart.component';
import { PanelModule } from 'primeng/panel';
import { TagModule } from 'primeng/tag';
import { Table, TableModule } from 'primeng/table';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { MenuItem } from 'primeng/api';
import { IColumn, IPaymentHistroy } from '../../shared/constants/interface';
import { LibraryService } from '../../shared/services/library.service';
import { TimelineModule } from 'primeng/timeline';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
// import { LineChartComponent } from '../../shared/components/line-chart/line-chart.component';
import { catchError, forkJoin, of } from 'rxjs';
// import { NotesComponent } from './notes/notes.component';
import { HeroBannerComponent } from './hero-banner/hero-banner.component';
import { PaymentsAnalytics } from './payments.helper';

interface EventItem {
  status?: string;
  date?: string;
  icon?: string;
  color?: string;
  content?: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [
    CardModule,
    ButtonModule,
    DataTabsComponent,
    SelectModule,
    FormsModule,
    FloatLabel,
    RouterModule,
    CommonModule,
    // DoughnutChartComponent,
    PanelModule,
    TagModule,
    TableModule,
    PaginatorModule,
    TimelineModule,
    LoaderComponent,
    // LineChartComponent,
    // NotesComponent,
    HeroBannerComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  name = '';
  libraries: any[] = [];
  selectedLibrary: any = {};
  activeSubscriptionCount: number = 0;
  lastMonthSubscriptionCount: number = 0;
  totalCustomersCount: number = 0;
  unreservedSubscriptionCount: number = 0;
  libraryViewCount: number = 0;
  seatsAllocatedChartDataset: any = {};
  loading = false;

  payments: IPaymentHistroy[] = [];
  paymentsData: IPaymentHistroy[] = [];
  paymentItems: MenuItem[] | undefined;
  first: number = 0;
  rows: number = 10;
  paymentDuration: string = 'Today';
  paymentsCols: IColumn[] = [
    { field: 'customer_name', header: 'Name' },
    { field: 'customer_phone', header: 'Phone' },
    { field: 'library_seat', header: 'Seat' },
    { field: 'created_at', header: 'Date' },
    { field: 'payment_amount', header: 'Amount' },
    { field: 'coupon_used', header: 'Coupon Used' },
    { field: 'discount_amount', header: 'Discount' },
    { field: 'payment_method', header: 'Payment Mode' },
  ];
  settlementEvents: EventItem[];
  settlementVisible = false;
  librariesChartDataset: any = {};
  customRegistrationData: any[] = [];
  notes: any = [];
  @ViewChild('dt') dt!: Table;
  userData: any;
  subscriptionsExpiring: any[] = [];
  oldLayoutEnabled = false;
  paymentAnalytics: any = {};
  constructor(
    private localstorageService: LocalstorageService,
    private localStorageService: LocalstorageService,
    private router: Router,
    private authService: AuthenticationService,
    private libraryService: LibraryService,
  ) {
    this.libraries = this.localstorageService.getItem(LSCONST.ACCOUNTS) || [];
    this.userData = this.localstorageService.getItem(LSCONST.USER_DATA) || [];
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT) ||
      this.libraries[0] ||
      {};
    this.name = this.selectedLibrary.name || '';
    this.settlementEvents = [
      {
        status: '₹ 25000',
        date: '15/10/2020',
        icon: 'pi pi-shopping-cart',
        color: '#9C27B0',
        content: 'Payment Received',
      },
      {
        status: 'Processing',
        date: '15/10/2020',
        icon: 'pi pi-cog',
        color: '#673AB7',
        content: 'Settlement Status',
      },
    ];
  }

  ngOnInit(): void {
    this.paymentItems = [
      {
        label: 'Today',
        command: () => {
          this.updatePaymentDuration('Today');
        },
      },
      {
        label: 'Last 7 days',
        command: () => {
          this.updatePaymentDuration('Last 7 days');
        },
      },
      {
        label: 'Last Month',
        command: () => {
          this.updatePaymentDuration('Last 30 days');
        },
      },
      {
        label: 'All Time',
        command: () => {
          this.updatePaymentDuration('All Time');
        },
      },
    ];
    this.loading = true;
    const payment$ = this.libraryService
      .getPaymentHistory(this.selectedLibrary.entityId)
      .pipe(
        catchError((err) => {
          console.error('Error in payment History:', err);
          return of(null); // fallback so forkJoin still resolves
        }),
      );
    const customRegistration$ = this.libraryService
      .getCustomRegistrationData({ library_id: this.selectedLibrary.entityId })
      .pipe(
        catchError((err) => {
          console.error('Error in custom registration:', err);
          return of(null); // fallback so forkJoin still resolves
        }),
      );

    forkJoin({
      payments: payment$,
      customRegistration: customRegistration$,
    }).subscribe((results: any) => {
      this.loading = false;
      this.paymentsData = results.payments;
      this.customRegistrationData = results.customRegistration;
      this.getLastMonthPaymentCount();
      this.updatePaymentDuration(this.isAdmin ? 'Last 7 days' : 'Today');
      this.updateChartDataset();
    });
    this.layoutCheck();
  }

  setActiveSubscriptionCount(value: number) {
    this.activeSubscriptionCount = value;
  }

  seatsOccupied(value: number) {
    this.seatsAllocatedChartDataset = {
      labels: ['Allocated', 'Empty'],
      data: [value, this.selectedLibrary.seats - value],
    };
  }

  setLastMonthSubscriptionCount(value: number) {
    this.lastMonthSubscriptionCount = value;
  }

  getTotalCustomersCount(value: number) {
    this.totalCustomersCount = value;
  }

  getUnreservedSubscriptionCount(value: any) {
    this.unreservedSubscriptionCount = value;
  }

  changeCurrentSelection() {
    this.localStorageService.setItem(
      LSCONST.SELECTED_LIB,
      this.selectedLibrary,
    );

    location.reload();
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

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
  }

  updatePaymentDuration(duration: string = 'Today') {
    this.first = 0;
    this.paymentDuration = duration;

    switch (duration) {
      case 'Today':
        this.payments = this.paymentsData
          .filter((payment) => {
            const today = new Date();
            const inputDate = new Date(
              payment.order_date || payment.order_start_date,
            );
            today.setHours(0, 0, 0, 0);
            inputDate.setHours(0, 0, 0, 0);
            return today.getTime() === inputDate.getTime();
          })
          .sort((a: any, b: any) => {
            // Sort by created_at in descending order (most recent first)
            const dateA: any = new Date(a.updated_at);
            const dateB: any = new Date(b.updated_at);
            return dateB - dateA; // Descending order
          });
        break;

      case 'Last 7 days':
        this.payments = this.paymentsData
          .filter((payment) => {
            const today = new Date();
            const inputDate = new Date(
              payment.order_date || payment.order_start_date,
            );

            // Set the time to midnight for both today and inputDate
            today.setHours(0, 0, 0, 0);
            inputDate.setHours(0, 0, 0, 0);

            // Get the date 7 days ago
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(today.getDate() - 7);
            sevenDaysAgo.setHours(0, 0, 0, 0);

            // Check if the input date is within the last 7 days
            return (
              inputDate.getTime() >= sevenDaysAgo.getTime() &&
              inputDate.getTime() <= today.getTime()
            );
          })
          .sort((a: any, b: any) => {
            // Sort by created_at in descending order (most recent first)
            const dateA: any = new Date(a.updated_at);
            const dateB: any = new Date(b.updated_at);
            return dateB - dateA; // Descending order
          });
        break;

      case 'Last 30 days':
        this.payments = this.paymentsData
          .filter((payment) => {
            const today = new Date();
            const inputDate = new Date(
              payment.order_date || payment.order_start_date,
            );

            // Set the time to midnight for both today and inputDate
            today.setHours(0, 0, 0, 0);
            inputDate.setHours(0, 0, 0, 0);

            // Get the date 30 days ago
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(today.getDate() - 30);
            thirtyDaysAgo.setHours(0, 0, 0, 0);

            // Check if the input date is within the last 30 days
            return (
              inputDate.getTime() >= thirtyDaysAgo.getTime() &&
              inputDate.getTime() <= today.getTime()
            );
          })
          .sort((a: any, b: any) => {
            // Sort by created_at in descending order (most recent first)
            const dateA: any = new Date(a.updated_at);
            const dateB: any = new Date(b.updated_at);
            return dateB - dateA; // Descending order
          });

        break;

      case 'All Time':
        this.payments = this.paymentsData.sort((a: any, b: any) => {
          // Sort by created_at in descending order (most recent first)
          const dateA: any = new Date(a.updated_at);
          const dateB: any = new Date(b.updated_at);
          return dateB - dateA; // Descending order
        });

        break;

      default:
        this.payments = this.paymentsData.sort((a: any, b: any) => {
          // Sort by created_at in descending order (most recent first)
          const dateA: any = new Date(a.updated_at);
          const dateB: any = new Date(b.updated_at);
          return dateB - dateA; // Descending order
        });

        break;
    }
    if (this.selectedLibrary.custom_registration_number) {
      this.paymentsCols.unshift(
        { field: 'custom_registration_id', header: 'Reg No.' },
        { field: 'custom_slip_id', header: 'Slip No.' },
      );
      this.payments = this.payments.map((order) => {
        const reg = this.customRegistrationData.find(
          (r) => r.order_id === order.order_id,
        );
        return reg ? { ...order, ...reg } : order;
      });
    }
  }

  private getLastMonthPaymentCount() {
    // const payments = this.paymentsData.filter((payment) => {
    //   const differenceInDays = this.getDaysDiffByKey(payment.created_at);
    //   return differenceInDays <= this.getTimeRange();
    // });
    // this.lastMonthPaymentCount = payments.reduce(
    //   (sum, payment) =>
    //     sum +
    //     payment.payment_amount +
    //     (parseFloat(payment.discount_amount) || 0),
    //   0
    // );
    // this.totalDiscountAmount = payments.reduce(
    //   (sum, payment) => sum + (parseFloat(payment.discount_amount) || 0),
    //   0
    // );
    this.paymentAnalytics = new PaymentsAnalytics(this.paymentsData);
  }

  // private getDaysDiffByKey(date: string): number {
  //   const today = new Date();
  //   const targetDate = new Date(date);

  //   // Calculate the difference in milliseconds
  //   const differenceInMillis = today.getTime() - targetDate.getTime();

  //   // Convert the difference from milliseconds to days
  //   return Math.round(differenceInMillis / (1000 * 3600 * 24));
  // }

  // private getTimeRange() {
  //   return DEFAULT_TIME_RANGE[this.userRole] || 0;
  // }

  private getChartData(payments: any[], numberOfDays: number) {
    const labels: string[] = [];
    const data: number[] = [];
    const tooltipData: number[] = [];
    const today = new Date();

    // Build a map from 'DD MMM' to count
    const countMap: Record<string, number> = {};
    const paymentsMap: Record<string, number> = {};

    for (let i = numberOfDays - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const day = date.getDate().toString().padStart(2, '0');
      const month = date
        .toLocaleString('en-US', { month: 'short' })
        .toUpperCase();
      const label = `${day} ${month}`;

      labels.push(label);
      countMap[label] = 0; // Initialize count to 0
      paymentsMap[label] = 0; // Initialize count to 0
    }
    // Compute the earliest date to include
    const earliestUTC = new Date(today);
    earliestUTC.setUTCDate(today.getUTCDate() - numberOfDays + 2);

    // Filter payments to only last `numberOfDays` (in UTC)
    const recentPayments = payments.filter((p) => {
      const paymentDate = new Date(p.created_at);
      return paymentDate >= earliestUTC;
    });
    // Count occurrences of each date
    recentPayments.forEach((p) => {
      const date = new Date(p.created_at);
      const day = date.getDate().toString().padStart(2, '0');
      const month = date
        .toLocaleString('en-US', { month: 'short' })
        .toUpperCase();
      const label = `${day} ${month}`;

      if (label in countMap) {
        countMap[label] += p.payment_amount;
        paymentsMap[label]++;
      }
    });

    // Build data array using label order
    labels.forEach((label) => {
      data.push(countMap[label]);
      tooltipData.push(paymentsMap[label]);
    });
    return { labels, data, tooltipData };
  }

  private updateChartDataset() {
    const data = this.getChartData(this.paymentsData, 30);
    const dataSet = {
      labels: data.labels,
      data: this.librariesChartDataset.data || [],
      tooltipData: data.tooltipData,
    };
    dataSet.data.push({
      label: this.selectedLibrary.name,
      data: data.data,
      fill: false,
      tension: 0.4,
    });
    this.librariesChartDataset = dataSet;
  }

  subscriptionsExpiringEvent(event: any[]) {
    this.subscriptionsExpiring = event;
  }

  private layoutCheck() {
    const value: any = this.localStorageService.getItem(
      LSCONST.LAYOUT + this.userData?.id,
    );
    this.oldLayoutEnabled = value ? true : false;
  }
}
