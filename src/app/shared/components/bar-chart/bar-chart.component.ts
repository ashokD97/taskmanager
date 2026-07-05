import { ChartModule } from 'primeng/chart';
import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  OnInit,
  PLATFORM_ID,
  ChangeDetectorRef,
  inject,
  Input,
} from '@angular/core';
@Component({
  selector: 'app-bar-chart',
  imports: [ChartModule],
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.scss',
})
export class BarChartComponent {
  colors: any[] = [
    '--p-cyan-500',
    '--p-orange-400',
    '--p-purple-300',
    '--p-pink-200',
    '--p-red-100',
  ];
  private _dataSet: any = {};
  tooltipData: any[] = [];
  get dataSet() {
    return this._dataSet;
  }
  @Input() set dataSet(value: any) {
    const documentStyle = getComputedStyle(document.documentElement);
    // this.tooltipData = value.tooltipData;
    this._dataSet = {
      labels: value.labels,
      data: value.data?.map((d: any, index: any) => {
        return d;
      }),
    };
    if (value.labels && value.data) {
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
        '--p-text-muted-color'
      );
      const surfaceBorder = documentStyle.getPropertyValue(
        '--p-content-border-color'
      );

      this.data = {
        labels: this.dataSet.labels,
        datasets: [
          {
            label: 'Hourly Check Ins',
            data: this.dataSet.data,
            backgroundColor: [
              'rgba(249, 115, 22, 0.2)',
              'rgba(6, 182, 212, 0.2)',
              'rgb(107, 114, 128, 0.2)',
              'rgba(139, 92, 246, 0.2)',
            ],
            borderColor: [
              'rgb(249, 115, 22)',
              'rgb(6, 182, 212)',
              'rgb(107, 114, 128)',
              'rgb(139, 92, 246)',
            ],
            borderWidth: 1,
          },
        ],
      };

      this.options = {
        maintainAspectRatio: false,
        aspectRatio: 0.7,
        plugins: {
          legend: {
            labels: {
              color: textColor,
            },
          },
          tooltip: {
            callbacks: {
              title: (items: any) => {
                return this.getHourRange(items[0].label);
              },
              label: (item: any) => {
                return 'Count: ' + item.formattedValue;
              },
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: textColorSecondary,
            },
            grid: {
              color: surfaceBorder,
            },
          },
          y: {
            ticks: {
              color: textColorSecondary,
            },
            grid: {
              color: surfaceBorder,
            },
          },
        },
      };
      this.cd.markForCheck();
    }
  }

  getHourRange(label: string): string {
    // Extract hour number and suffix (am/pm)
    const match = label.match(/^(\d{1,2})(am|pm)$/i);
    if (!match) throw new Error('Invalid time label');

    let hour = parseInt(match[1], 10);
    let suffix = match[2].toLowerCase();

    // Convert to 24-hour format
    if (suffix === 'pm' && hour !== 12) hour += 12;
    if (suffix === 'am' && hour === 12) hour = 0;

    // Add 1 hour (wrap around 24)
    const nextHour = (hour + 1) % 24;

    // Convert back to 12-hour format with suffix
    const formatHour = (h: number) => {
      const hr = h % 12 === 0 ? 12 : h % 12;
      const suf = h < 12 ? 'am' : 'pm';
      return `${hr}${suf}`;
    };

    return `Time: ${label}-${formatHour(nextHour)}`;
  }
}
