import { Component } from '@angular/core';
import { sectionWiseData } from '../../mockData';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-section-comparison',
  imports: [FormsModule],
  templateUrl: './section-comparison.component.html',
  styleUrl: './section-comparison.component.scss',
})
export class SectionComparisonComponent {
  COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

  sectionWiseData: any = sectionWiseData;

  availableClasses = Object.keys(this.sectionWiseData);
  selectedClass = this.availableClasses[0];

  get currentData() {
    return this.sectionWiseData[this.selectedClass] || [];
  }
}
