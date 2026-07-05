import { Component } from '@angular/core';
import { LibraryDetailsComponent } from '../admin/library-details/library-details.component';
import { AnalyticsComponent } from '../admin/analytics/analytics.component';
import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-executive',
  imports: [LibraryDetailsComponent, AnalyticsComponent, TabsModule],
  templateUrl: './executive.component.html',
  styleUrl: './executive.component.scss',
})
export class ExecutiveComponent {
  constructor() {}
  value: number = 0;
}
