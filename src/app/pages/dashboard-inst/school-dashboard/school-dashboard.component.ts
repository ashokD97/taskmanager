import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatsCardComponent } from './stats-card/stats-card.component';
import { SectionComparisonComponent } from './section-comparison/section-comparison.component';
import { ClassWiseChartComponent } from './class-wise-chart/class-wise-chart.component';
// import { AttendanceInsightsComponent } from './attendance-insights/attendance-insights.component';
import { AttendanceTrendChartComponent } from './attendance-trend-chart/attendance-trend-chart.component';
import { SchoolHeroBannerComponent } from './school-hero-banner/school-hero-banner.component';
import { SchoolAttendanceService } from '../../../shared/services/school-attendance.service';
import { StudentService } from '../students/student.service';
import { StaffService } from '../staff-management/staff.service';
import { ClassService } from '../classes/class.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  selector: 'app-school-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    StatsCardComponent,
    SectionComparisonComponent,
    ClassWiseChartComponent,
    // AttendanceInsightsComponent,
    AttendanceTrendChartComponent,
    SchoolHeroBannerComponent,
  ],
  templateUrl: './school-dashboard.component.html',
  styleUrl: './school-dashboard.component.scss',
})
export class SchoolDashboardComponent implements OnInit {
  private attendanceService = inject(SchoolAttendanceService);
  private studentService = inject(StudentService);
  private staffService = inject(StaffService);
  private classService = inject(ClassService);
  private localStorageService = inject(LocalstorageService);

  loading = true;
  insights: any = null;

  classes: any[] = [];
  students: any[] = [];
  staff: any[] = [];

  selectedDate: string = new Date().toISOString().split('T')[0];

  get schoolId(): number {
    const account: any = this.localStorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    return account?.schoolId || account?.entityId;
  }

  get schoolName(): string {
    const account: any = this.localStorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    return account?.schoolName || account?.name;
  }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;

    const requests = {
      insights: this.attendanceService
        .getAttendanceInsights(this.schoolId, this.selectedDate)
        .pipe(catchError(() => of({ success: false, insights: null }))),
      students: this.studentService
        .getStudentList(this.schoolId)
        .pipe(catchError(() => of({ success: false, students: [] }))),
      staff: this.staffService
        .getStaffList(this.schoolId)
        .pipe(catchError(() => of({ success: false, staff: [] }))),
      classes: this.classService
        .getClasses(this.schoolId)
        .pipe(catchError(() => of({ success: false, classes: [] }))),
    };

    forkJoin(requests).subscribe({
      next: (res: any) => {
        this.insights = res.insights?.success ? res.insights.insights : null;
        this.students = res.students?.success ? res.students.students : [];
        this.staff = res.staff?.success ? res.staff.staff : [];
        this.classes = res.classes?.success ? res.classes.classes : [];

        this.loading = false;
      },
      error: (err) => {
        console.error('Critical error loading dashboard data', err);
        this.loading = false;
      },
    });
  }

  get presentPercentage(): string {
    if (!this.insights?.total_students) return '0.0';
    return (
      (this.insights.students_present / this.insights.total_students) *
      100
    ).toFixed(1);
  }

  get absentPercentage(): string {
    if (!this.insights?.total_students) return '0.0';
    return (
      (this.insights.students_absent / this.insights.total_students) *
      100
    ).toFixed(1);
  }

  get avgAttendance(): number {
    return parseFloat(this.presentPercentage);
  }

  get lowAttendanceCount(): number {
    // Ideally this would come from an API, for now filtering students if attendance property exists
    return this.students.filter((s: any) => s.attendance < 75).length;
  }
}
