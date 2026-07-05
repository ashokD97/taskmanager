import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-school-hero-banner',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './school-hero-banner.component.html',
  styleUrl: './school-hero-banner.component.scss',
})
export class SchoolHeroBannerComponent {
  @Input() title: string = 'School Management System';
  @Input() subtitle: string =
    'Manage students, classes, attendance, and performance in one place';
  @Input() totalStudents: number = 0;
  @Input() totalClasses: number = 0;
  @Input() attendanceRate: string = '0';
  @Input() loading: boolean = false;
}
