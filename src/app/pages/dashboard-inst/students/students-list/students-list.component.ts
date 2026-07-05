import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StudentTableComponent } from '../../school-dashboard/student-table/student-table.component';
import { Student } from '../student.model';

type SortOption = 'name' | 'rollNo' | 'attendance' | 'grade';

@Component({
  selector: 'app-students-list',
  templateUrl: './students-list.component.html',
  styleUrls: ['./students-list.component.scss'],
  imports: [FormsModule, StudentTableComponent],
})
export class StudentsListComponent {
  @Input() students: Student[] = [];

  sortBy: SortOption = 'rollNo';
  viewMode: 'grid' | 'table' = 'grid';

  get sortedStudents(): Student[] {
    return [...this.students].sort((a, b) => {
      switch (this.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rollNo':
          return a.rollNo.toString().localeCompare(b.rollNo);
        case 'attendance':
          return b.attendance - a.attendance;
        case 'grade':
          const order: Record<string, number> = {
            'A+': 5,
            A: 4,
            'B+': 3,
            B: 2,
            C: 1,
          };
          return (order[b.grade] || 0) - (order[a.grade] || 0);
        default:
          return 0;
      }
    });
  }

  gradeClass(grade: string): string {
    return (
      {
        'A+': 'grade green',
        A: 'grade blue',
        'B+': 'grade yellow',
        B: 'grade orange',
        C: 'grade red',
      }[grade] || 'grade blue'
    );
  }

  attendanceClass(att: number): string {
    if (att >= 90) return 'attendance good';
    if (att >= 75) return 'attendance medium';
    return 'attendance poor';
  }
}
