import { Component, OnInit } from '@angular/core';
import { StudentService } from './student.service';
import { Student } from './student.model';
import { AddStudentComponent } from './add-student/add-student.component';
import { ClassSectionNavComponent } from './class-section-nav/class-section-nav.component';
// import { InsightsDashboardComponent } from './insights-dashboard/insights-dashboard.component';
import { StudentHeaderComponent } from './student-header/student-header.component';
import { StudentsListComponent } from './students-list/students-list.component';
import { Class, ClassService, Section } from '../classes/class.service';
import { FormsModule } from '@angular/forms';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';

@Component({
  selector: 'app-students',
  imports: [
    StudentHeaderComponent,
    ClassSectionNavComponent,
    // InsightsDashboardComponent,
    StudentsListComponent,
    AddStudentComponent,
    FormsModule,
  ],
  templateUrl: './students.component.html',
  styleUrl: './students.component.scss',
})
export class StudentsComponent implements OnInit {
  selectedClass = '';
  selectedSection = '';
  searchQuery = '';
  showAddStudentModal = false;

  students: Student[] = [];
  classes: Class[] = [];
  sections: Section[] = [];
  loading = false;

  constructor(
    private studentService: StudentService,
    private classService: ClassService,
    private localStorageService: LocalstorageService,
  ) {}

  get schoolId(): number {
    const account: any = this.localStorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    return account?.schoolId || account?.entityId;
  }

  ngOnInit(): void {
    this.loadClasses();
    this.loadStudents();
  }

  loadClasses() {
    this.classService.getClasses(this.schoolId).subscribe({
      next: (res) => {
        if (res.success && res.classes.length > 0) {
          this.classes = res.classes;
          this.onClassChange(this.classes[0].name);
        }
      },
    });
  }

  loadSections(className: string) {
    const cls = this.classes.find((c) => c.name === className);
    if (cls) {
      this.classService.getSections(cls.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.sections = res.sections;
            if (this.sections.length > 0) {
              this.selectedSection = this.sections[0].name;
            } else {
              this.selectedSection = '';
            }
          }
        },
      });
    }
  }

  loadStudents() {
    this.loading = true;
    this.studentService.getStudentList(this.schoolId).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          // Mapping backend fields to frontend interface if needed
          // The current Student interface uses camelCase, but backend uses underscore_case for listStudents SELECT *
          this.students =
            res.students?.map((s: any) => ({
              id: s.id,
              name: `${s.first_name} ${s.last_name}`,
              rollNo: s.roll_no || s.admission_no || 'N/A',
              class: s.class_name || 'N/A',
              section: s.section_name || 'N/A',
              grade: s.grade || 'A', // Better placeholder or map if available
              attendance: s.attendance_percentage || 95, // Map actual if available
              parentName: s.parent_name || 'Guardian',
              parentPhone: s.parent_phone || 'N/A',
              email: s.student_email || s.email || 'N/A',
              bloodGroup: s.blood_group || 'O+',
              gender: s.gender,
              schoolId: this.schoolId,
            })) || [];
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Error loading students', err);
      },
    });
  }

  get currentStudents() {
    return this.students.filter(
      (student) =>
        student.class === this.selectedClass &&
        student.section === this.selectedSection,
    );
  }

  get filteredStudents() {
    const query = this.searchQuery.toLowerCase();

    return this.currentStudents.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.rollNo.toLowerCase().includes(query) ||
        student.parentName.toLowerCase().includes(query),
    );
  }

  onSearchChange(value: string) {
    this.searchQuery = value;
  }

  onClassChange(value: string) {
    this.selectedClass = value;
    this.loadSections(value);
  }

  onSectionChange(value: string) {
    this.selectedSection = value;
  }

  onStudentAdded() {
    this.loadStudents();
    console.log('Student added successfully!');
  }
}
