import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-student-header',
  imports: [],
  templateUrl: './student-header.component.html',
  styleUrl: './student-header.component.scss',
})
export class StudentHeaderComponent {
  @Input() searchQuery = '';
  @Output() searchChange = new EventEmitter<string>();
  @Output() addStudent = new EventEmitter<void>();

  onInputChange(value: string) {
    this.searchChange.emit(value);
  }
}
