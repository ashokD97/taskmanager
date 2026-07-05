import { Component } from '@angular/core';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
} from 'primeng/autocomplete';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { FormsModule } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { LineChartComponent } from '../../../shared/components/line-chart/line-chart.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { PaymentService } from '../../../shared/services/payment.service';

@Component({
  selector: 'app-analytics',
  imports: [
    AutoCompleteModule,
    FormsModule,
    FloatLabelModule,
    LineChartComponent,
    LoaderComponent,
  ],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss',
})
export class AnalyticsComponent {
  libraries: any[] = [];
  selectedLibrary!: any;
  currentLibraries: any[] = [];
  librariesChartDataset: any = {};
  loading = false;
  constructor(
    private notificationsService: NotificationsService,
    private paymentService: PaymentService
  ) {}

  private getPaymentHistory(library: any) {
    this.loading = true;
    this.paymentService.getPaymentHistory({ libraryId: library.id }).subscribe(
      (res) => {
        this.loading = false;
        // this.paymentHistory = res;
        // this.prepareTableData();
        const data = this.getLast60DaysStats(res);
        const dataSet = {
          labels: data.labels,
          data: this.librariesChartDataset.data || [],
        };
        dataSet.data.push({
          libraryId: library.id,
          label: library.title,
          data: data.data,
          fill: false,
          tension: 0.4,
        });
        this.librariesChartDataset = dataSet;
      },
      (err) => {
        this.loading = false;
      }
    );
  }

  searchLibraries(event: AutoCompleteCompleteEvent) {
    this.notificationsService
      .searchLibraries(event.query)
      .subscribe((res: any) => {
        this.libraries = res;
      });
  }

  onLibrarySelect(event: any) {
    console.log(event);
    this.currentLibraries.push(this.selectedLibrary);
    this.getPaymentHistory(this.selectedLibrary);
    this.selectedLibrary = '';
  }

  removeLibraryData(library: any) {
    this.currentLibraries = this.currentLibraries.filter(
      (l) => l.id != library.id
    );
    this.librariesChartDataset = {
      labels: this.librariesChartDataset.labels,
      data: this.librariesChartDataset.data.filter(
        (l: any) => l.libraryId != library.id
      ),
    };
  }

  getPaymentCount(libraryId: string) {
    const data = this.librariesChartDataset.data?.find(
      (l: any) => l.libraryId == libraryId
    );
    return data && data.data
      ? data.data?.reduce((acc: any, num: any) => acc + num, 0)
      : 0;
  }

  private getLast60DaysStats(payments: any[]) {
    const labels: string[] = [];
    const data: number[] = [];

    const today = new Date();

    // Build a map from 'DD MMM' to count
    const countMap: Record<string, number> = {};

    for (let i = 59; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const day = date.getDate().toString().padStart(2, '0');
      const month = date
        .toLocaleString('en-US', { month: 'short' })
        .toUpperCase();
      const label = `${day} ${month}`;

      labels.push(label);
      countMap[label] = 0; // Initialize count to 0
    }
    // Count occurrences of each date
    payments.forEach((p) => {
      const date = new Date(p.created_at);
      const day = date.getDate().toString().padStart(2, '0');
      const month = date
        .toLocaleString('en-US', { month: 'short' })
        .toUpperCase();
      const label = `${day} ${month}`;

      if (label in countMap) {
        countMap[label]++;
      }
    });

    // Build data array using label order
    labels.forEach((label) => {
      data.push(countMap[label]);
    });
    return { labels, data };
  }
}
