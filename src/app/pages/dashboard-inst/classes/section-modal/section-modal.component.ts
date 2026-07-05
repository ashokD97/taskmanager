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
import { Section } from '../class.model';

@Component({
  selector: 'app-section-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './section-modal.component.html',
  styleUrl: './section-modal.component.scss',
})
export class SectionModalComponent implements OnChanges {
  @Input() open = false;
  @Input() initialData?: Section;
  @Input() gradeName = '';

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  sectionLetter = '';
  teacher = '';
  students = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] || changes['open'] || changes['gradeName']) {
      if (this.initialData) {
        // Extract section letter: "9A" -> "A"
        this.sectionLetter = this.initialData.name.replace(this.gradeName, '');
        this.teacher = this.initialData.teacher || '';
        this.students = this.initialData.students?.toString() || '';
      } else {
        this.sectionLetter = '';
        this.teacher = '';
        this.students = '';
      }
    }
  }

  submit() {
    if (!this.sectionLetter.trim()) {
      console.warn('Section letter is required');
      return;
    }

    const payload = {
      name: `${this.gradeName}${this.sectionLetter.trim().toUpperCase()}`,
      teacher: this.teacher.trim(),
      students: Number(this.students) || 0,
    };

    console.log('Emitting section save:', payload);
    this.save.emit(payload);
  }
}
