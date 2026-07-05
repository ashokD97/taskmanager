import { Component, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import {
  TableRowExpandEvent,
  TableRowCollapseEvent,
  TableModule,
  Table,
} from 'primeng/table';
import { PaymentService } from '../../../shared/services/payment.service';
import { TagModule } from 'primeng/tag';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { FloatLabelModule } from 'primeng/floatlabel';
import { RatingModule } from 'primeng/rating';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TabsModule } from 'primeng/tabs';
import { ToastModule } from 'primeng/toast';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { IColumn } from '../../../shared/constants/interface';
import { PanelModule } from 'primeng/panel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { DoughnutChartComponent } from '../../../shared/components/doughnut-chart/doughnut-chart.component';
import { PaymentsChartComponent } from './payments-chart/payments-chart.component';
import { LibraryService } from '../../../shared/services/library.service';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-library-payments',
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
    PaginatorModule,
    PanelModule,
    PaymentsChartComponent,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    DoughnutChartComponent,
    DialogModule,
    TooltipModule,
  ],
  templateUrl: './library-payments.component.html',
  styleUrl: './library-payments.component.scss',
  providers: [MessageService],
})
export class LibraryPaymentsComponent {
  name = '';
  libraries: any[] = [];
  selectedLibrary: any = {};
  loading = false;
  orders: any[] = [];
  printOrders: any[] = [];
  rangeDates: Date[] | undefined = [];
  expandedRows = {};
  rangeOptions: any[] = [
    { label: 'Today', value: '1' },
    { label: 'Yesterday', value: '2' },
    { label: 'Last 7 Days', value: '4' },
    { label: 'Custom', value: '3' },
  ];
  paymentHistory: any[] = [];

  rangeOptionValue: string = '4';
  totalPayment = 0;
  totalDiscount = 0;
  totalCount = 0;
  printPaymentHistory = [];
  first: number = 0;
  rows: number = 10;
  @ViewChild('dt') dt!: Table;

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
  paymentMethods: any[] = [
    { name: 'All', value: 0, filterValue: '' },
    { name: 'App Online', value: 1, filterValue: 'Razorpay' },
    { name: 'Portal Online', value: 2, filterValue: 'Online' },
    { name: 'Portal Cash', value: 3, filterValue: 'Cash' },
  ];
  selectedPaymentMethod = '';
  paymentsChartDataset: any = {};
  multipleDays = false;
  doughnutChartDataset: any = {
    labels: [],
    data: [],
  };
  categoryWisePayments = {
    appOnline: 0,
    partnerOnline: 0,
    partnerCash: 0,
  };
  doughnutChartVisible = false;
  currentOrders: any[] = [];
  showReceiptModal = false;
  selectedTransaction: any = null;
  showEditModal = false;
  editingTransaction: any = null;
  saving = false;
  sharing = false;
  downloading = false;
  printing = false;

  constructor(
    private messageService: MessageService,
    private paymentService: PaymentService,
    private localstorageService: LocalstorageService,
    private authService: AuthenticationService,
    private libraryService: LibraryService,
  ) {
    this.libraries = this.localstorageService.getItem(LSCONST.LIBRARIES) || [];
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) ||
      this.libraries[0] ||
      {};
    this.name = this.selectedLibrary.name || '';
  }

  ngOnInit() {
    this.getPaymentHistory();
    // this.getPrintPaymentHistory();
  }

  private getPaymentHistory() {
    this.loading = true;
    this.libraryService
      .getPaymentHistory(this.selectedLibrary.id, true)
      .subscribe(
        (res) => {
          this.loading = false;
          this.paymentHistory = res;
          this.prepareTableData();
        },
        (err) => {
          this.loading = false;
        },
      );
  }

  private getPrintPaymentHistory() {
    this.loading = true;
    this.paymentService
      .getPrintPaymentHistory({ libraryId: this.selectedLibrary.id })
      .subscribe(
        (res) => {
          this.loading = false;
          this.printPaymentHistory = res;
          this.preparePrintTableData();
        },
        (err) => {
          this.loading = false;
        },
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
      case '4':
        const today = new Date();
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 6);
        this.rangeDates = [weekAgo, today];

        const todayIST = this.toISTDateOnly(today);
        const weekAgoIST = this.toISTDateOnly(weekAgo);

        paymentData = this.paymentHistory.filter((p) => {
          const inputDateIST = this.toISTDateOnly(new Date(p.created_at));
          return (
            inputDateIST.getTime() >= weekAgoIST.getTime() &&
            inputDateIST.getTime() <= todayIST.getTime()
          );
        });
        break;
    }
    this.orders = paymentData.sort((a: any, b: any) => b.id - a.id);
    this.currentOrders = this.orders;
    this.totalCount = paymentData.length;
    this.totalDiscount = 0;
    this.totalPayment = 0;
    this.categoryWisePayments = {
      appOnline: 0,
      partnerOnline: 0,
      partnerCash: 0,
    };
    this.orders.forEach((o) => {
      this.totalPayment += o.payment_amount;
      this.totalDiscount += parseFloat(o.discount_amount || 0);
      switch (o.payment_method) {
        case 'Razorpay':
          this.categoryWisePayments.appOnline += o.payment_amount;
          break;
        case 'Online':
          this.categoryWisePayments.partnerOnline += o.payment_amount;
          break;
        case 'Cash':
          this.categoryWisePayments.partnerCash += o.payment_amount;
          break;
      }
    });
    this.updateChartDataset();
  }

  private preparePrintTableData() {}

  onTimeRangeChange() {
    this.multipleDays = false;
    this.paymentsChartDataset = {};
    this.doughnutChartVisible = false;
    this.prepareTableData();
    this.preparePrintTableData();
  }

  onDateSelect(event: any) {
    if (this.rangeDates?.length == 2) {
      this.prepareTableData();
      this.preparePrintTableData();
    }
  }

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
  }

  get isAdmin() {
    return this.authService.isAdmin;
  }

  exportAll() {
    const oldValue = this.dt.value;
    this.dt.value = this.paymentHistory; // Temporarily set full data
    this.dt.value.forEach((payment) => {
      const date = new Date(payment.created_at),
        day = date.getDate().toString().padStart(2, '0'),
        month = date.toLocaleString('en-US', {
          month: 'short',
          timeZone: 'Asia/Kolkata',
        }),
        year = date.getFullYear(),
        time = date.toLocaleString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Kolkata',
        });

      payment.created_at = `${day} ${month} ${year} ${time}`;
      payment.payment_method = this.getPaymentMode(payment.payment_method);
    });
    this.dt.exportCSV({
      selectionOnly: false,
    });
    this.dt.value = oldValue; // Restore original value if needed
  }

  get exportFileName() {
    return 'Payments ' + this.selectedLibrary.name;
  }

  getPaymentMode(mode: string) {
    const modeStr = mode.toLowerCase();
    switch (modeStr) {
      case 'razorpay':
        return 'App Online';
      case 'cash':
        return 'Portal - Cash';
      case 'online':
        return 'Portal - Online';
      default:
        return '';
    }
  }

  private checkMultipleDays() {
    if (this.rangeOptionValue === '4') {
      return 6;
    }
    if (!this.rangeDates || !this.rangeDates[1]) {
      return 1;
    }
    const [start, end] = (this.rangeDates || []).map((d) => new Date(d));
    const diffMs = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  private getChartData(payments: any[]) {
    const labels: string[] = [];
    const datasets: any = [
      {
        type: 'bar',
        label: 'App Online',
        data: [],
      },
      {
        type: 'bar',
        label: 'Portal Online',
        data: [],
      },
      {
        type: 'bar',
        label: 'Portal Cash',
        data: [],
      },
    ];
    const today = new Date(this.rangeDates ? this.rangeDates[1] : '');

    // Build a map from 'DD MMM' to count
    const countMap: any = {};
    const numberOfDays = this.checkMultipleDays();
    for (let i = numberOfDays; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const day = date.getDate().toString().padStart(2, '0');
      const month = date
        .toLocaleString('en-US', { month: 'short' })
        .toUpperCase();
      const label = `${day} ${month}`;

      labels.push(label);
      countMap[label] = {
        razorpay: 0,
        online: 0,
        cash: 0,
      }; // Initialize count to 0
    }
    // Compute the earliest date to include
    const earliestUTC = new Date(today);
    earliestUTC.setUTCDate(today.getUTCDate() - numberOfDays);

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
        countMap[label][p.payment_method.toLowerCase()] += p.payment_amount;
      }
    });

    // Build data array using label order
    labels.forEach((label) => {
      const appOnline = countMap[label]['razorpay'] || 0;
      const partnerOnline = countMap[label]['online'] || 0;
      const partnerCash = countMap[label]['cash'] || 0;
      datasets[0].data.push(appOnline);
      datasets[1].data.push(partnerOnline);
      datasets[2].data.push(partnerCash);
    });
    return { labels, data: datasets };
  }

  private getChartDataSingleDay(payments: any[]) {}

  private updateChartDataset() {
    this.paymentsChartDataset = {};
    this.doughnutChartDataset = {
      labels: ['App Online', 'Portal Online', 'Portal Cash'],
      data: [
        this.categoryWisePayments.appOnline,
        this.categoryWisePayments.partnerOnline,
        this.categoryWisePayments.partnerCash,
      ],
    };
    setTimeout(() => {
      this.doughnutChartVisible = this.orders.length ? true : false;
    }, 500);
    const isMultipleDays = this.checkMultipleDays() > 1;
    this.multipleDays = isMultipleDays;
    if (
      isMultipleDays &&
      (this.rangeOptionValue == '4' ||
        this.rangeDates?.filter((d) => d).length == 2)
    ) {
      this.multipleDays = true;
      const data = this.getChartData(this.orders);
      // const dataSet = {
      //   labels: data.labels,
      //   data: this.paymentsChartDataset.data || [],
      // };
      // dataSet.data.push({
      //   label: this.selectedLibrary.name,
      //   data: data.data,
      //   fill: false,
      //   tension: 0.4,
      // });
      this.paymentsChartDataset = data;
    }
  }

  private toISTDateOnly(date: Date): Date {
    // Convert to IST (UTC+5:30)
    const utc = date.getTime() + date.getTimezoneOffset() * 60000;
    const istOffset = 5.5 * 60 * 60000; // 5 hours 30 minutes in milliseconds
    const istTime = new Date(utc + istOffset);

    // Set to midnight in IST
    istTime.setHours(0, 0, 0, 0);
    return istTime;
  }

  private groupByHourIST = (entries: any[]) => {
    // Labels in 12-hour format with am/pm
    const labels = Array.from({ length: 24 }, (_, i) => {
      const hour = i % 12 === 0 ? 12 : i % 12;
      const suffix = i < 12 ? 'am' : 'pm';
      return `${hour}${suffix}`;
    });

    // Init counts with 0
    const data = Array(24).fill(0);

    entries.forEach(({ created_at, customer_id }) => {
      const date = new Date(created_at);

      // Convert UTC -> IST (+5:30)
      const istDate = new Date(date.getTime());
      const hour = istDate.getHours(); // 0–23 in IST
      data[hour] += 1;
    });
    return { labels, data };
  };

  get splitPercent() {
    const { appOnline, partnerOnline, partnerCash } = this.categoryWisePayments;

    const total = appOnline + partnerOnline + partnerCash;

    if (total === 0) {
      return {
        appOnline: 0,
        partnerOnline: 0,
        partnerCash: 0,
      };
    }

    return {
      appOnline: +((appOnline / total) * 100).toFixed(2),
      partnerOnline: +((partnerOnline / total) * 100).toFixed(2),
      partnerCash: +((partnerCash / total) * 100).toFixed(2),
    };
  }

  filterByPaymentMethod() {
    console.log(this.selectedPaymentMethod);
    if (this.selectedPaymentMethod) {
      this.orders = this.currentOrders.filter((o) => {
        return o.payment_method == this.selectedPaymentMethod;
      });
    } else {
      this.orders = this.currentOrders;
    }
  }

  viewReceipt(transaction: any) {
    this.selectedTransaction = { ...transaction };
    this.showReceiptModal = true;
  }

  editPayment(transaction: any) {
    this.editingTransaction = { ...transaction };
    this.showEditModal = true;
  }

  savePaymentEdit() {
    this.saving = true;
    this.libraryService
      .updatePayment(
        this.editingTransaction.order_id,
        this.editingTransaction.payment_amount.toString(),
      )
      .subscribe(
        (res) => {
          this.saving = false;
          this.showEditModal = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Payment Updated',
            detail: 'The payment amount has been successfully updated',
          });
          this.getPaymentHistory();
        },
        (err) => {
          this.saving = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Update Failed',
            detail: 'Failed to update payment amount',
          });
        },
      );
  }

  printReceipt() {
    this.printing = true;
    this.loading = true;
    try {
      const printContent = document.getElementById('receipt-content');
      if (!printContent) return;

      const windowUrl = 'about:blank';
      const uniqueName = new Date();
      const windowName = 'Print' + uniqueName.getTime();
      const printWindow = window.open(
        windowUrl,
        windowName,
        'left=50000,top=50000,width=0,height=0',
      );

      if (printWindow) {
        printWindow.document.write(`
        <html>
          <head>
            <title>Receipt - ${this.selectedTransaction.customer_name}</title>
            <style>
              body { font-family: 'Inter', sans-serif; padding: 20px; }
              .receipt-container { max-width: 400px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 8px; }
              .header { text-align: center; margin-bottom: 20px; border-bottom: 2px dashed #eee; padding-bottom: 10px; }
              .library-name { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
              .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
              .label { color: #666; }
              .value { font-weight: 600; color: #333; }
              .total-row { border-top: 2px dashed #eee; margin-top: 15px; padding-top: 15px; font-size: 18px; font-weight: bold; }
              .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #888; }
            </style>
          </head>
          <body>
            <div class="receipt-container">
              <div class="header">
                <div class="library-name">${this.selectedLibrary.name}</div>
                <div class="label">Transaction Receipt</div>
              </div>
              <div class="detail-row">
                <span class="label">Customer Name</span>
                <span class="value">${this.selectedTransaction.customer_name}</span>
              </div>
              <div class="detail-row">
                <span class="label">Phone</span>
                <span class="value">${this.selectedTransaction.customer_phone}</span>
              </div>
              <div class="detail-row">
                <span class="label">Seat</span>
                <span class="value">${this.selectedTransaction.library_seat || 'UR'}</span>
              </div>
              <div class="detail-row">
                <span class="label">Date</span>
                <span class="value">${new Date(this.selectedTransaction.created_at).toLocaleDateString('en-IN')}</span>
              </div>
              <div class="detail-row">
                <span class="label">Payment Mode</span>
                <span class="value">${this.getPaymentMode(this.selectedTransaction.payment_method)}</span>
              </div>
              <div class="detail-row">
                <span class="label">Discount</span>
                <span class="value">₹${this.selectedTransaction.discount_amount || 0}</span>
              </div>
              <div class="total-row">
                <div class="detail-row">
                  <span class="label">Total Amount</span>
                  <span class="value">₹${this.selectedTransaction.payment_amount}</span>
                </div>
              </div>
              <div class="footer">
                <p>Thank you for using our services!</p>
                <p>Generated on ${new Date().toLocaleString('en-IN')}</p>
              </div>
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              };
            </script>
          </body>
        </html>
      `);
        printWindow.document.close();
      }
    } finally {
      this.printing = false;
      this.loading = false;
    }
  }

  async downloadReceipt() {
    this.downloading = true;
    this.loading = true;
    try {
      const receiptElement = document.getElementById('receipt-content');
      if (!receiptElement) return;

      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(receiptElement, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
      });

      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `Receipt_${this.selectedTransaction.customer_name}_${new Date().getTime()}.png`;
      link.click();

      this.messageService.add({
        severity: 'success',
        summary: 'Downloaded',
        detail: 'Receipt downloaded as image',
      });
    } catch (error) {
      console.error('Error generating receipt image:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to download receipt',
      });
    } finally {
      this.downloading = false;
      this.loading = false;
    }
  }

  async shareReceipt() {
    this.sharing = true;
    this.loading = true;
    try {
      const receiptElement = document.getElementById('receipt-content');
      if (!receiptElement) return;

      const shareData = {
        title: `Receipt from ${this.selectedLibrary.name}`,
        text: `Receipt for ${this.selectedTransaction.customer_name}\nAmount: ₹${this.selectedTransaction.payment_amount}\nDate: ${new Date(this.selectedTransaction.created_at).toLocaleDateString('en-IN')}`,
      };

      if (navigator.share && navigator.canShare) {
        const html2canvas = (await import('html2canvas')).default;
        const canvas = await html2canvas(receiptElement, { scale: 2 });
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/png'),
        );

        if (blob) {
          const file = new File([blob], 'receipt.png', { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              ...shareData,
              files: [file],
            });
            return;
          }
        }
        // Fallback if files can't be shared
        await navigator.share(shareData);
      } else {
        // WhatsApp fallback
        const text = encodeURIComponent(
          `*Receipt from ${this.selectedLibrary.name}*\n\n` +
            `*Customer:* ${this.selectedTransaction.customer_name}\n` +
            `*Seat:* ${this.selectedTransaction.library_seat || 'UR'}\n` +
            `*Amount Paid:* ₹${this.selectedTransaction.payment_amount}\n` +
            `*Date:* ${new Date(this.selectedTransaction.created_at).toLocaleDateString('en-IN')}\n\n` +
            `Thank you!`,
        );
        window.open(`https://wa.me/?text=${text}`, '_blank');
      }
    } catch (error) {
      console.error('Error sharing receipt:', error);
    } finally {
      this.sharing = false;
      this.loading = false;
    }
  }
}
