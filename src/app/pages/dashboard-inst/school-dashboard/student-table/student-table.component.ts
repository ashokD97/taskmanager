import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Student } from '../../students/student.model';

@Component({
  selector: 'app-student-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-table.component.html',
  styleUrls: ['./student-table.component.scss'],
})
export class StudentTableComponent {
  @Input() students: Student[] = [];

  selectedClass = signal<string>('all');
  selectedSection = signal<string>('all');
  searchQuery = signal<string>('');

  filteredStudents = computed(() => {
    const query = this.searchQuery().toLowerCase();

    return this.students.filter((student: Student) => {
      const matchesClass =
        this.selectedClass() === 'all' ||
        student.class === this.selectedClass();

      const matchesSection =
        this.selectedSection() === 'all' ||
        student.section === this.selectedSection();

      const matchesSearch =
        student.name.toLowerCase().includes(query) ||
        student.rollNo.toString().toLowerCase().includes(query);

      return matchesClass && matchesSection && matchesSearch;
    });
  });

  getAttendanceBadge(percentage: number) {
    if (percentage >= 90) return 'green';
    if (percentage >= 80) return 'blue';
    if (percentage >= 70) return 'orange';
    return 'red';
  }
}
