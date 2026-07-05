import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import {
  TableModule,
  TableRowExpandEvent,
  TableRowCollapseEvent,
} from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { RatingModule } from 'primeng/rating';
import { FormsModule } from '@angular/forms';
import { PaymentService } from '../../../shared/services/payment.service';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FloatLabelModule } from 'primeng/floatlabel';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { TabsModule } from 'primeng/tabs';
@Component({
  selector: 'app-payments',
  imports: [
    TableModule,
    TagModule,
    ToastModule,
    RatingModule,
    ButtonModule,
    CommonModule,
    FormsModule,
    DatePickerModule,
    SelectButtonModule,
    FloatLabelModule,
    LoaderComponent,
    TabsModule,
  ],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss',
  providers: [MessageService],
})
export class PaymentsComponent {
  loading = false;
  orders: any[] = [];
  printOrders: any[] = [];
  rangeDates: Date[] | undefined = [];
  expandedRows = {};
  rangeOptions: any[] = [
    { label: 'Today', value: '1' },
    { label: 'Yesterday', value: '2' },
    { label: 'Custom', value: '3' },
  ];
  paymentHistory: any[] = [];

  rangeOptionValue: string = '1';
  totalPayment = 0;
  totalDiscount = 0;
  totalCount = 0;
  printPaymentHistory = [];
  constructor(
    private messageService: MessageService,
    private paymentService: PaymentService
  ) {}

  ngOnInit() {
    this.getPaymentHistory();
    this.getPrintPaymentHistory();
  }

  private getPaymentHistory() {
    this.loading = true;
    this.paymentService.getPaymentHistory({}).subscribe(
      (res) => {
        this.loading = false;
        this.paymentHistory = res;
        this.prepareTableData();
      },
      (err) => {
        this.loading = false;
      }
    );
  }

  private getPrintPaymentHistory() {
    this.loading = true;
    this.paymentService.getPrintPaymentHistory({}).subscribe(
      (res) => {
        this.loading = false;
        this.printPaymentHistory = res;
        this.preparePrintTableData();
      },
      (err) => {
        this.loading = false;
      }
    );
  }

  private prepareTableData() {
    let paymentData: any = [];
    this.orders = [];
    switch (this.rangeOptionValue) {
      case '1':
        paymentData = this.paymentHistory.filter((p) => {
          const todayIST = this.toISTDateOnly(new Date());
          const inputDateIST = this.toISTDateOnly(new Date(p.created_at));

          return todayIST.getTime() === inputDateIST.getTime();
        });
        break;
      case '2':
        paymentData = this.paymentHistory.filter((p) => {
          const now = new Date();
          now.setDate(now.getDate() - 1); // Get yesterday
          const yesterdayIST = this.toISTDateOnly(now);

          const inputDateIST = this.toISTDateOnly(new Date(p.created_at));

          return yesterdayIST.getTime() === inputDateIST.getTime();
        });
        break;
      case '3':
        const fromDateRaw = this.rangeDates?.[0];
        const toDateRaw = this.rangeDates?.[1];

        if (fromDateRaw && toDateRaw) {
          const fromDate = this.toISTDateOnly(new Date(fromDateRaw));
          const toDate = this.toISTDateOnly(new Date(toDateRaw));
          paymentData = this.paymentHistory.filter((p) => {
            const fromDateIST = this.toISTDateOnly(fromDate); // assumed input
            const toDateIST = this.toISTDateOnly(toDate); // assumed input

            const inputDateIST = this.toISTDateOnly(new Date(p.created_at));

            return (
              inputDateIST.getTime() >= fromDateIST.getTime() &&
              inputDateIST.getTime() <= toDateIST.getTime()
            );
          });
        }

        break;
    }
    paymentData.forEach((p: any) => {
      const ifExistsIndex = this.orders.findIndex(
        (item: any) => item.library_id === p.library_id
      );
      if (ifExistsIndex >= 0) {
        this.orders[ifExistsIndex].orders.push(p);
        this.orders[ifExistsIndex].count = this.orders[ifExistsIndex].count + 1;
        this.orders[ifExistsIndex].payment_total =
          this.orders[ifExistsIndex].payment_total +
          (parseFloat(p.payment_amount) || 0);
        this.orders[ifExistsIndex].discount_total =
          this.orders[ifExistsIndex].discount_total +
          (parseFloat(p.discount_amount) || 0);
      } else {
        const newLib: any = {
          library_id: p.library_id,
          library_name: p.library_name,
          payment_total: parseFloat(p.payment_amount || 0),
          discount_total: parseFloat(p.discount_amount || 0),
          contact_name: p.library_contact_name,
          contact_number: p.library_contact_number,
          count: 1,
          orders: [],
        };
        newLib.orders.push(p);
        this.orders.push(newLib);
      }
    });
    this.totalCount = 0;
    this.totalDiscount = 0;
    this.totalPayment = 0;
    this.orders.forEach((o) => {
      this.totalCount += o.count;
      this.totalPayment += o.payment_total;
      this.totalDiscount += o.discount_total;
    });
  }

  private preparePrintTableData() {
    let paymentData: any = [];
    this.printOrders = [];
    switch (this.rangeOptionValue) {
      case '1':
        paymentData = this.printPaymentHistory.filter((p: any) => {
          const todayIST = this.toISTDateOnly(new Date());
          const inputDateIST = this.toISTDateOnly(new Date(p.created_at));

          return todayIST.getTime() === inputDateIST.getTime();
        });
        break;
      case '2':
        paymentData = this.printPaymentHistory.filter((p: any) => {
          const now = new Date();
          now.setDate(now.getDate() - 1); // Get yesterday
          const yesterdayIST = this.toISTDateOnly(now);

          const inputDateIST = this.toISTDateOnly(new Date(p.created_at));

          return yesterdayIST.getTime() === inputDateIST.getTime();
        });
        break;
      case '3':
        const fromDateRaw = this.rangeDates?.[0];
        const toDateRaw = this.rangeDates?.[1];

        if (fromDateRaw && toDateRaw) {
          const fromDate = this.toISTDateOnly(new Date(fromDateRaw));
          const toDate = this.toISTDateOnly(new Date(toDateRaw));
          paymentData = this.printPaymentHistory.filter((p: any) => {
            const fromDateIST = this.toISTDateOnly(fromDate); // assumed input
            const toDateIST = this.toISTDateOnly(toDate); // assumed input

            const inputDateIST = this.toISTDateOnly(new Date(p.created_at));

            return (
              inputDateIST.getTime() >= fromDateIST.getTime() &&
              inputDateIST.getTime() <= toDateIST.getTime()
            );
          });
        }

        break;
    }
    paymentData.forEach((p: any) => {
      const ifExistsIndex = this.printOrders.findIndex(
        (item: any) => item.library_id === p.library_id
      );
      if (ifExistsIndex >= 0) {
        this.printOrders[ifExistsIndex].printOrders.push(p);
        this.printOrders[ifExistsIndex].count =
          this.printOrders[ifExistsIndex].count + 1;
        this.printOrders[ifExistsIndex].payment_total =
          this.printOrders[ifExistsIndex].payment_total +
          (parseFloat(p.payment_amount) || 0);
        this.printOrders[ifExistsIndex].discount_total =
          this.printOrders[ifExistsIndex].discount_total +
          (parseFloat(p.discount_amount) || 0);
      } else {
        const newLib: any = {
          library_id: p.library_id,
          library_name: p.library_name,
          payment_total: parseFloat(p.payment_amount || 0),
          discount_total: parseFloat(p.discount_amount || 0),
          contact_name: p.library_contact_name,
          contact_number: p.library_contact_number,
          count: 1,
          printOrders: [],
        };
        newLib.printOrders.push(p);
        this.printOrders.push(newLib);
      }
    });
    // this.totalCount = 0;
    // this.totalDiscount = 0;
    // this.totalPayment = 0;
    // this.printOrders.forEach((o) => {
    //   this.totalCount += o.count;
    //   this.totalPayment += o.payment_total;
    //   this.totalDiscount += o.discount_total;
    // });
  }

  expandAll() {
    this.expandedRows = this.orders.reduce(
      (acc: any, p) => (acc[p.id] = true) && acc,
      {}
    );
  }

  collapseAll() {
    this.expandedRows = {};
  }

  getSeverity(status: string) {
    switch (status) {
      case 'INSTOCK':
        return 'success';
      case 'LOWSTOCK':
        return 'warn';
      case 'OUTOFSTOCK':
        return 'danger';
      default:
        return undefined;
    }
  }

  getStatusSeverity(status: string) {
    switch (status) {
      case 'PENDING':
        return 'warn';
      case 'DELIVERED':
        return 'success';
      case 'CANCELLED':
        return 'danger';
      default:
        return undefined;
    }
  }

  onRowExpand(event: TableRowExpandEvent) {
    this.messageService.add({
      severity: 'info',
      summary: 'Product Expanded',
      detail: event.data.name,
      life: 3000,
    });
  }

  onRowCollapse(event: TableRowCollapseEvent) {
    this.messageService.add({
      severity: 'success',
      summary: 'Product Collapsed',
      detail: event.data.name,
      life: 3000,
    });
  }

  onTimeRangeChange() {
    this.prepareTableData();
    this.preparePrintTableData();
  }

  onDateSelect(event: any) {
    if (this.rangeDates?.length == 2) {
      this.prepareTableData();
      this.preparePrintTableData();
    }
  }

  settlePayment() {}

  private toISTDateOnly(date: Date): Date {
    // Convert to IST (UTC+5:30)
    const utc = date.getTime() + date.getTimezoneOffset() * 60000;
    const istOffset = 5.5 * 60 * 60000; // 5 hours 30 minutes in milliseconds
    const istTime = new Date(utc + istOffset);

    // Set to midnight in IST
    istTime.setHours(0, 0, 0, 0);
    return istTime;
  }
}
