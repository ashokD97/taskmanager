import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClassData } from '../class.model';

@Component({
  selector: 'app-class-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './class-modal.component.html',
  styleUrl: './class-modal.component.scss',
})
export class ClassModalComponent implements OnChanges {
  @Input() open = false;
  @Input() initialData?: ClassData;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<Omit<ClassData, 'id' | 'sections'>>();

  grade = '';
  academicYear = '2025-26';
  selectedColor = COLOR_OPTIONS[0];

  readonly colors = COLOR_OPTIONS;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] || changes['open']) {
      if (this.initialData) {
        this.grade = this.initialData.grade;
        this.academicYear = this.initialData.academic_year || '2025-26';
        this.selectedColor = this.initialData.color || COLOR_OPTIONS[0];
      } else {
        this.grade = '';
        this.academicYear = '2025-26';
        this.selectedColor = COLOR_OPTIONS[0];
      }
    }
  }

  submit() {
    if (!this.grade.trim()) return;

    this.save.emit({
      grade: this.grade.trim(),
      academic_year: this.academicYear.trim(),
      color: this.selectedColor,
    } as any);
  }
}

const COLOR_OPTIONS = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f59e0b', // amber
  '#10b981', // emerald
  '#06b6d4', // cyan
  '#ef4444', // red
  '#3b82f6', // blue
];
