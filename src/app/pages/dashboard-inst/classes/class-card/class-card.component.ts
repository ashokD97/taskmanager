import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import { ClassData, Section } from '../class.model';

@Component({
  selector: 'app-class-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './class-card.component.html',
  styleUrl: './class-card.component.scss',
  animations: [
    trigger('cardAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate(
          '300ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
    ]),
    trigger('expandAnim', [
      transition(':enter', [
        style({ height: 0, opacity: 0 }),
        animate('300ms ease', style({ height: '*', opacity: 1 })),
      ]),
      transition(':leave', [
        animate('300ms ease', style({ height: 0, opacity: 0 })),
      ]),
    ]),
  ],
})
export class ClassCardComponent {
  @Input({ required: true }) classData!: ClassData;

  @Output() edit = new EventEmitter<ClassData>();
  @Output() delete = new EventEmitter<number>();
  @Output() addSection = new EventEmitter<number>();
  @Output() editSection = new EventEmitter<{
    classId: number;
    section: Section;
  }>();
  @Output() deleteSection = new EventEmitter<{
    classId: number;
    sectionId: number;
  }>();

  isExpanded = false;

  get totalStudents(): number {
    return this.classData.sections.reduce(
      (sum, s) => sum + (s.students || 0),
      0,
    );
  }

  toggle() {
    this.isExpanded = !this.isExpanded;
  }
}
