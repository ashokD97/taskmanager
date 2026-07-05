import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { ChartModule } from 'primeng/chart';
@Component({
  selector: 'app-doughnut-chart',
  imports: [ChartModule],
  templateUrl: './doughnut-chart.component.html',
  styleUrl: './doughnut-chart.component.scss',
})
export class DoughnutChartComponent implements OnInit {
  @Input() dataSet: any;
  @Input() position: string = '';
  @Input() hideLegend = false;
  @Input() title = 'Seats Allocated';
  data: any;
  options: any;

  platformId = inject(PLATFORM_ID);

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.initChart();
  }

  initChart() {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);
      const textColor = documentStyle.getPropertyValue('--p-text-color');

      this.data = {
        labels: this.dataSet.labels,
        datasets: [
          {
            data: this.dataSet.data,
            // backgroundColor: [
            //   documentStyle.getPropertyValue('--p-cyan-500'),
            //   documentStyle.getPropertyValue('--p-orange-500'),
            //   documentStyle.getPropertyValue('--p-gray-500'),
            // ],
            // hoverBackgroundColor: [
            //   documentStyle.getPropertyValue('--p-cyan-400'),
            //   documentStyle.getPropertyValue('--p-orange-400'),
            //   documentStyle.getPropertyValue('--p-gray-400'),
            // ],
          },
        ],
      };

      this.options = {
        cutout: '60%',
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
            display: this.hideLegend ? false : true,
            labels: {
              color: textColor,
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              padding: 16,
            },
            position: this.position || 'bottom',
          },
        },
      };
      this.cd.markForCheck();
    }
  }
}
