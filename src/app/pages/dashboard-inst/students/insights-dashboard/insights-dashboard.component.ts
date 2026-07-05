import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';

interface Student {
  name: string;
  gender: 'Male' | 'Female';
  attendance: number;
  grade: string;
}

interface Insight {
  label: string;
  value: string | number;
  subtitle: string;
  gradient: string;
  bg: string;
  icon: 'users' | 'attendance' | 'award' | 'trend';
}

@Component({
  selector: 'app-insights-dashboard',
  templateUrl: './insights-dashboard.component.html',
  styleUrls: ['./insights-dashboard.component.scss'],
  imports: [CommonModule],
})
export class InsightsDashboardComponent implements OnChanges {
  @Input() students: Student[] = [];
  @Input() selectedClass = '';
  @Input() selectedSection = '';

  insights: Insight[] = [];

  ngOnChanges() {
    this.buildInsights();
  }

  private buildInsights() {
    const total = this.students.length;

    const avgAttendance =
      total > 0
        ? Math.round(
            this.students.reduce((sum, s) => sum + s.attendance, 0) / total
          )
        : 0;

    const excellent = this.students.filter((s) => s.grade === 'A+').length;
    const male = this.students.filter((s) => s.gender === 'Male').length;
    const female = this.students.filter((s) => s.gender === 'Female').length;

    this.insights = [
      {
        icon: 'users',
        label: 'Total Students',
        value: total,
        subtitle: `${male} Boys, ${female} Girls`,
        gradient: 'blue',
        bg: 'blue',
      },
      {
        icon: 'attendance',
        label: 'Avg Attendance',
        value: `${avgAttendance}%`,
        subtitle: avgAttendance >= 90 ? 'Excellent!' : 'Needs Improvement',
        gradient: 'green',
        bg: 'green',
      },
      {
        icon: 'award',
        label: 'A+ Students',
        value: excellent,
        subtitle:
          total > 0
            ? `${Math.round((excellent / total) * 100)}% of class`
            : '—',
        gradient: 'amber',
        bg: 'amber',
      },
      {
        icon: 'trend',
        label: 'Class Performance',
        value: avgAttendance >= 90 ? 'High' : 'Good',
        subtitle: `Class ${this.selectedClass}-${this.selectedSection}`,
        gradient: 'purple',
        bg: 'purple',
      },
    ];
  }
}
