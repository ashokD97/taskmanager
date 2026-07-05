import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Staff, CreateStaffPayload, UpdateStaffPayload } from '../staff.model';

@Component({
  selector: 'app-staff-dialog',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './staff-dialog.component.html',
  styleUrls: ['./staff-dialog.component.scss'],
})
export class StaffDialogComponent implements OnChanges {
  @Input({ required: true }) open = false;
  @Input() staff: Staff | null = null;
  @Input() schoolId: number = 0;

  @Output() close = new EventEmitter<boolean>();
  @Output() submitCreate = new EventEmitter<CreateStaffPayload>();
  @Output() submitUpdate = new EventEmitter<UpdateStaffPayload>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      employeeCode: ['', Validators.required],
      designation: ['Teacher', Validators.required],
      department: [''],
      employmentType: ['FULL_TIME', Validators.required],
      joiningDate: [
        new Date().toISOString().split('T')[0],
        Validators.required,
      ],
      isActive: [true],
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['open'] && this.open) {
      if (this.staff) {
        // Edit mode: populate form with existing staff
        this.form.patchValue({
          employeeCode: this.staff.employee_code,
          designation: this.staff.designation,
          department: this.staff.department || '',
          employmentType: this.staff.employment_type,
          joiningDate: this.staff.joining_date?.split('T')[0],
          isActive: this.staff.is_active,
          name: this.staff.name,
          email: this.staff.email,
        });
        this.form.get('name')?.disable();
        this.form.get('email')?.disable();
      } else {
        // Add mode: reset form
        this.form.reset({
          employeeCode: '',
          designation: 'Teacher',
          department: '',
          employmentType: 'FULL_TIME',
          joiningDate: new Date().toISOString().split('T')[0],
          isActive: true,
          name: '',
          email: '',
        });
        this.form.get('name')?.enable();
        this.form.get('email')?.enable();
      }
    }
  }

  get isEditMode(): boolean {
    return this.staff !== null;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.getRawValue();

    if (this.isEditMode) {
      const updatePayload: UpdateStaffPayload = {
        designation: formValue.designation,
        department: formValue.department || undefined,
        employmentType: formValue.employmentType,
        isActive: formValue.isActive,
      };
      this.submitUpdate.emit(updatePayload);
    } else {
      const createPayload: CreateStaffPayload = {
        schoolId: this.schoolId, // Will be set by parent component
        employeeCode: formValue.employeeCode,
        designation: formValue.designation,
        department: formValue.department || undefined,
        employmentType: formValue.employmentType,
        joiningDate: formValue.joiningDate,
        name: formValue.name,
        email: formValue.email,
      };
      this.submitCreate.emit(createPayload);
    }
    this.close.emit(false);
  }

  onCancel() {
    this.close.emit(false);
  }
}
