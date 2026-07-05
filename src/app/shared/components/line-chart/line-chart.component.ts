import { ChartModule } from 'primeng/chart';
import { CommonModule, isPlatformBrowser } from '@angular/common';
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
  selector: 'app-line-chart',
  imports: [ChartModule, CommonModule],
  templateUrl: './line-chart.component.html',
  styleUrl: './line-chart.component.scss',
})
export class LineChartComponent implements OnInit {
  colors: any[] = [
    '--p-cyan-500',
    '--p-orange-400',
    '--p-purple-300',
    '--p-pink-200',
    '--p-red-100',
  ];
  private _dataSet: any = {};
  tooltipData: any[] = [];
  isEmpty = false;
  @Input() loading = false;

  get dataSet() {
    return this._dataSet;
  }
  @Input() set dataSet(value: any) {
    const documentStyle = getComputedStyle(document.documentElement);
    this.tooltipData = value.tooltipData || [];
    this._dataSet = {
      labels: value.labels || [],
      data: value.data?.map((d: any, index: any) => {
        return {
          ...d,
          borderColor: documentStyle.getPropertyValue(this.colors[index]),
        };
      }),
    };

    // Determine if data is empty (only zeros or no data points)
    this.isEmpty =
      !value.data ||
      value.data.length === 0 ||
      value.data.every(
        (d: any) =>
          !d.data ||
          d.data.length === 0 ||
          d.data.every((val: any) => val === 0),
      );

    this.initChart();
  }
  data: any;
  options: any;
  platformId = inject(PLATFORM_ID);
  @Input() title = 'Payments History';

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.initChart();
  }

  initChart() {
    if (!isPlatformBrowser(this.platformId)) return;

    const documentStyle = getComputedStyle(document.documentElement);

    const textColor = documentStyle.getPropertyValue('--p-text-color');
    const textMuted = documentStyle.getPropertyValue('--p-text-muted-color');
    const gridColor = documentStyle.getPropertyValue(
      '--p-content-border-color',
    );

    const canvas = document.querySelector('canvas') as HTMLCanvasElement;
    const ctx = canvas?.getContext('2d');

    this.data = {
      labels: this.dataSet.labels,
      datasets: this.dataSet.data?.map((ds: any, index: number) => {
        const baseColor = documentStyle.getPropertyValue(this.colors[index]);

        // 🌈 Gradient line
        const gradientLine = ctx?.createLinearGradient(0, 0, 0, 300);
        gradientLine?.addColorStop(0, baseColor.trim());
        gradientLine?.addColorStop(0.95, `${baseColor.trim()}55`);
        gradientLine?.addColorStop(1, `${baseColor.trim()}33`);

        // 🌫️ Gradient fill (glass glow)
        const gradientFill = ctx?.createLinearGradient(0, 0, 0, 300);
        gradientFill?.addColorStop(0, `${baseColor.trim()}55`);
        gradientFill?.addColorStop(1, 'rgba(255,255,255,0.5)');

        return {
          ...ds,
          borderColor: gradientLine,
          backgroundColor: gradientFill,
          fill: true,

          borderWidth: 3,
          tension: 0.45,

          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: '#ffffff',
          pointHoverBorderColor: baseColor,
        };
      }),
    };

    this.options = {
      responsive: true,
      maintainAspectRatio: false, // ✅ keeps container height
      aspectRatio: 0.75,
      interaction: {
        mode: 'index',
        intersect: false,
      },

      animation: {
        duration: 900,
        easing: 'easeOutQuart',
      },

      plugins: {
        title: {
          display: !!this.title,
          text: this.title,
          align: 'start', // ⬅️ top-left
          color: textColor,
          padding: {
            bottom: 12,
          },
          font: {
            size: 14,
            weight: '600',
          },
        },
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            color: textColor,
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            padding: 16,
          },
        },

        tooltip: {
          backgroundColor: 'rgba(17, 24, 39, 0.75)', // glass
          titleColor: '#ffffff',
          bodyColor: '#e5e7eb',
          cornerRadius: 12,
          padding: 14,
          displayColors: false,

          callbacks: {
            footer: (items: any) =>
              `Payments Count: ${
                this.tooltipData[items[0]?.dataIndex] ?? 'N/A'
              }`,
          },
        },
      },

      scales: {
        x: {
          ticks: {
            color: textMuted,
            padding: 10,
          },
          grid: {
            color: 'rgba(255,255,255,0.06)',
            borderDash: [6, 6],
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: textMuted,
            padding: 10,
          },
          grid: {
            color: 'rgba(255,255,255,0.06)',
            borderDash: [6, 6],
            drawBorder: false,
          },
        },
      },
    };

    this.cd.markForCheck();
  }
}
