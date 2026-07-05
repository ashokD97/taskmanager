import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Class, ClassService, Section } from '../../classes/class.service';
import { StudentService } from '../student.service';

@Component({
  selector: 'app-add-student',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-student.component.html',
  styleUrls: ['./add-student.component.scss'],
})
export class AddStudentComponent implements OnInit {
  @Input() schoolId!: number;
  @Output() close = new EventEmitter<void>();
  @Output() studentAdded = new EventEmitter<void>();

  studentForm: FormGroup;
  classes: Class[] = [];
  sections: Section[] = [];
  academicYears: string[] = [];
  loading = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private studentService: StudentService,
    private classService: ClassService,
  ) {
    this.studentForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      dob: ['', Validators.required],
      gender: ['Male', Validators.required],
      admissionNo: ['', Validators.required],
      academicYear: ['', Validators.required],
      classId: ['', Validators.required],
      sectionId: ['', Validators.required],
      rollNo: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.generateAcademicYears();
    if (this.schoolId) {
      this.loadClasses();
    }
  }

  generateAcademicYears() {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth(); // 0-indexed, 0 = Jan

    // Academic year usually starts in April or June. Let's assume June for "current".
    // If we're in early 2026, the "current" active year might still be 2025-26.
    let startYear = currentMonth < 5 ? currentYear - 1 : currentYear;

    for (let i = 0; i < 5; i++) {
      const year = startYear - i;
      const nextYear = (year + 1).toString().slice(-2);
      this.academicYears.push(`${year}-${nextYear}`);
    }

    // Default to the most recent one
    this.studentForm.patchValue({ academicYear: this.academicYears[0] });
  }

  loadClasses() {
    this.classService.getClasses(this.schoolId).subscribe({
      next: (res) => {
        if (res.success) {
          this.classes = res.classes;
        }
      },
      error: (err) => {
        console.error('Error loading classes', err);
      },
    });
  }

  onClassChange() {
    const classId = this.studentForm.get('classId')?.value;
    this.sections = [];
    this.studentForm.patchValue({ sectionId: '' });
    if (classId) {
      this.classService.getSections(classId).subscribe({
        next: (res) => {
          if (res.success) {
            this.sections = res.sections;
          }
        },
        error: (err) => {
          console.error('Error loading sections', err);
        },
      });
    }
  }

  onSubmit() {
    if (this.studentForm.invalid) return;

    this.loading = true;
    this.error = '';
    const formValue = this.studentForm.value;

    // Step 1: Create Student
    this.studentService
      .createStudent({
        schoolId: this.schoolId,
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        dob: formValue.dob,
        gender: formValue.gender,
        admissionNo: formValue.admissionNo,
      })
      .subscribe({
        next: (res) => {
          if (res.success) {
            // Step 2: Enroll Student
            this.enrollStudent(res.studentId, formValue);
          } else {
            this.loading = false;
            this.error = 'Failed to create student.';
          }
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Error occurred while creating student.';
          console.error(err);
        },
      });
  }

  enrollStudent(studentId: number, formValue: any) {
    this.studentService
      .enrollStudent({
        studentId: studentId,
        schoolId: this.schoolId,
        academicYear: formValue.academicYear,
        classId: formValue.classId,
        sectionId: formValue.sectionId,
        rollNo: formValue.rollNo,
      })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.studentAdded.emit();
            this.close.emit();
          } else {
            this.error = 'Student created but enrollment failed.';
          }
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Student created but enrollment failed.';
          console.error(err);
        },
      });
  }
}
