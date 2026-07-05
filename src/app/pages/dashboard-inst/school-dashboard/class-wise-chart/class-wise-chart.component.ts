import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-class-wise-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './class-wise-chart.component.html',
  styleUrl: './class-wise-chart.component.scss',
})
export class ClassWiseChartComponent {
  @Input() classes: any[] = [];
}
