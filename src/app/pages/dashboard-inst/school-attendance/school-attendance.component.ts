import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SchoolAttendanceService } from '../../../shared/services/school-attendance.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';

@Component({
  selector: 'app-school-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './school-attendance.component.html',
  styleUrl: './school-attendance.component.scss',
})
export class SchoolAttendanceComponent implements OnInit {
  viewMode: 'students' | 'staff' = 'students';
  selectedDate: string = new Date().toISOString().split('T')[0];

  classes: any[] = [];
  sections: any[] = [];
  selectedClassId: any = null;
  selectedSectionId: any = null;

  attendanceData: any[] = [];
  insights: any = {
    total_students: 0,
    total_staff: 0,
    students_present: 0,
    students_absent: 0,
  };

  loading = false;
  markingAttendance = false;
  searchTerm = '';

  constructor(
    private attendanceService: SchoolAttendanceService,
    private localStorageService: LocalstorageService,
  ) {}

  ngOnInit(): void {
    const user = this.localStorageService.getItem<any>('user');
    this.loadClasses();
    this.loadInsights();
  }
  get schoolId(): number {
    const account: any = this.localStorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    return account?.schoolId || account?.entityId;
  }

  loadClasses() {
    this.attendanceService.listClasses(this.schoolId).subscribe({
      next: (res) => {
        if (res.success) {
          this.classes = res.classes;
          if (this.classes.length > 0) {
            this.selectedClassId = this.classes[0].id;
            this.loadSections(this.selectedClassId);
          }
        }
      },
    });
  }

  loadSections(classId: any) {
    this.attendanceService.listSections(classId).subscribe({
      next: (res) => {
        if (res.success) {
          this.sections = res.sections;
          if (this.sections.length > 0) {
            this.selectedSectionId = this.sections[0].id;
            if (this.viewMode === 'students') {
              this.loadAttendance();
            }
          }
        }
      },
    });
  }

  loadAttendance() {
    this.loading = true;
    if (this.viewMode === 'students') {
      this.attendanceService
        .getAttendanceBySection(
          this.selectedClassId,
          this.selectedSectionId,
          this.selectedDate,
        )
        .subscribe({
          next: (res) => {
            this.attendanceData = res.attendance;
            this.loading = false;
          },
          error: () => (this.loading = false),
        });
    } else {
      this.attendanceService
        .getStaffAttendance(this.schoolId, this.selectedDate)
        .subscribe({
          next: (res) => {
            this.attendanceData = res.attendance;
            this.loading = false;
          },
          error: () => (this.loading = false),
        });
    }
  }

  loadInsights() {
    this.attendanceService
      .getAttendanceInsights(this.schoolId, this.selectedDate)
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.insights = res.insights;
          }
        },
      });
  }

  onViewModeChange(mode: 'students' | 'staff') {
    this.viewMode = mode;
    this.loadAttendance();
  }

  onClassChange() {
    this.loadSections(this.selectedClassId);
  }

  onSectionChange() {
    this.loadAttendance();
  }

  onDateChange() {
    this.loadAttendance();
    this.loadInsights();
  }

  markAttendance(item: any, status: 'P' | 'A' | 'L') {
    const adminUser = this.localStorageService.getItem<any>('user');
    const payload: any = {
      schoolId: this.schoolId,
      attendanceDate: this.selectedDate,
      status: status,
      markedBy: adminUser?.id || 1,
      classId: this.selectedClassId,
      sectionId: this.selectedSectionId,
    };

    if (this.viewMode === 'students') {
      payload.studentId = item.student_id;
      payload.enrollmentId = item.enrollment_id;
    } else {
      payload.studentId = item.id; // for staff
      payload.enrollmentId = 0;
    }

    this.attendanceService.markAttendance(payload).subscribe({
      next: (res) => {
        if (res.success) {
          item.status = status;
          this.loadInsights();
        }
      },
    });
  }
}
