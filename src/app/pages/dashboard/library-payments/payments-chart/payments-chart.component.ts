import { ChartModule } from 'primeng/chart';
import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  OnInit,
  PLATFORM_ID,
  ChangeDetectorRef,
  inject,
  effect,
  Input,
} from '@angular/core';
@Component({
  selector: 'app-payments-chart',
  imports: [ChartModule],
  templateUrl: './payments-chart.component.html',
  styleUrl: './payments-chart.component.scss',
})
export class PaymentsChartComponent {
  colors: any[] = [
    '#4f46e5', // INDIGO (App Online)
    '#10b981', // EMERALD (Portal Online)
    '#f59e0b', // AMBER (Portal Cash)
    '#3b82f6', // BLUE
    '#6366f1', // VIOLET
  ];
  private _dataSet: any = {};
  get dataSet() {
    return this._dataSet;
  }
  @Input() set dataSet(value: any) {
    if (value.data) {
      this._dataSet = {
        labels: value.labels,
        data: value.data.map((d: any, index: any) => {
          return {
            ...d,
            borderColor: this.colors[index % this.colors.length],
            backgroundColor: this.colors[index % this.colors.length],
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 32,
          };
        }),
      };
      this.initChart();
    }
  }
  data: any;
  options: any;
  platformId = inject(PLATFORM_ID);

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.initChart();
  }

  initChart() {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);
      const textColor = documentStyle.getPropertyValue('--p-text-color');
      const textColorSecondary = documentStyle.getPropertyValue(
        '--p-text-muted-color',
      );
      const surfaceBorder = documentStyle.getPropertyValue(
        '--p-content-border-color',
      );

      this.data = {
        // labels: [
        //   'January',
        //   'February',
        //   'March',
        //   'April',
        //   'May',
        //   'June',
        //   'July',
        // ],
        // datasets: [
        //   {
        //     type: 'bar',
        //     label: 'Dataset 1',
        //     backgroundColor: documentStyle.getPropertyValue('--p-cyan-500'),
        //     data: [50, 25, 12, 48, 90, 76, 42],
        //   },
        //   {
        //     type: 'bar',
        //     label: 'Dataset 2',
        //     backgroundColor: documentStyle.getPropertyValue('--p-gray-500'),
        //     data: [21, 84, 24, 75, 37, 65, 34],
        //   },
        //   {
        //     type: 'bar',
        //     label: 'Dataset 3',
        //     backgroundColor: documentStyle.getPropertyValue('--p-orange-500'),
        //     data: [41, 52, 24, 74, 23, 21, 32],
        //   },
        // ],
        labels: this.dataSet.labels,
        datasets: this.dataSet.data,
      };

      this.options = {
        maintainAspectRatio: false,
        aspectRatio: 0.8,
        plugins: {
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleFont: { size: 13, weight: 'bold' },
            bodyFont: { size: 12 },
            padding: 12,
            cornerRadius: 8,
            boxPadding: 6,
          },
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: '#64748b',
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 20,
              font: {
                size: 12,
                weight: '600',
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
            },
            grid: {
              display: false,
              drawBorder: false,
            },
          },
          y: {
            stacked: true,
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: (value: any) => '₹' + value,
            },
            grid: {
              color: 'rgba(226, 232, 240, 0.4)',
              drawBorder: false,
            },
          },
        },
      };
      this.cd.markForCheck();
    }
  }
}
