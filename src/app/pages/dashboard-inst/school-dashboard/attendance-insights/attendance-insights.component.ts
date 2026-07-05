import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

type InsightType = 'success' | 'warning' | 'info';

@Component({
  selector: 'app-attendance-insights',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './attendance-insights.component.html',
  styleUrls: ['./attendance-insights.component.scss'],
})
export class AttendanceInsightsComponent implements OnChanges {
  @Input() students: any[] = [];

  insights: {
    icon: string;
    title: string;
    description: string;
    type: InsightType;
  }[] = [];

  ngOnChanges(): void {
    this.calculateInsights();
  }

  calculateInsights(): void {
    if (!this.students || this.students.length === 0) {
      this.insights = [];
      return;
    }

    const lowAttendanceStudents = this.students.filter(
      (s) => (s.attendance || 0) < 80,
    );

    const excellentAttendanceStudents = this.students.filter(
      (s) => (s.attendance || 0) >= 95,
    );

    const totalAttendance = this.students.reduce(
      (sum, s) => sum + (s.attendance || 0),
      0,
    );
    const avgAttendance = totalAttendance / this.students.length;

    this.insights = [
      {
        icon: 'pi pi-star-fill',
        title: 'Top Performers',
        description: `${excellentAttendanceStudents.length} students have reached the 95%+ attendance milestone.`,
        type: 'success',
      },
      {
        icon: 'pi pi-exclamation-triangle',
        title: 'Early Warning',
        description: `${lowAttendanceStudents.length} students are currently under the 80% threshold.`,
        type: 'warning',
      },
      {
        icon: 'pi pi-chart-bar',
        title: 'Overall Average',
        description: `Your school-wide attendance average is holding at ${avgAttendance.toFixed(1)}%.`,
        type: 'info',
      },
    ];
  }
}
