import { Component, OnInit, inject } from '@angular/core';
import { ClassData, Section } from './class.model';
import { ClassCardComponent } from './class-card/class-card.component';
import { FormsModule } from '@angular/forms';
import { ClassModalComponent } from './class-modal/class-modal.component';
import { SectionModalComponent } from './section-modal/section-modal.component';
import { ClassService } from './class.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-classes',
  standalone: true,
  imports: [
    CommonModule,
    ClassCardComponent,
    FormsModule,
    ClassModalComponent,
    SectionModalComponent,
  ],
  templateUrl: './classes.component.html',
  styleUrl: './classes.component.scss',
})
export class ClassesComponent implements OnInit {
  private classService = inject(ClassService);
  private localStorageService = inject(LocalstorageService);

  classes: ClassData[] = [];
  loading = false;

  searchQuery = '';
  isClassModalOpen = false;
  isSectionModalOpen = false;

  editingClass?: ClassData;
  editingSection: {
    classId: number;
    section?: Section;
  } | null = null;

  get schoolId(): number {
    const account: any = this.localStorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    return account?.schoolId || account?.entityId;
  }

  ngOnInit() {
    this.loadClasses();
  }

  private colors = [
    'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', // Indigo-Purple
    'linear-gradient(135deg, #3b82f6 0%, #2dd4bf 100%)', // Blue-Teal
    'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)', // Rose-Orange
    'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)', // Violet-Pink
    'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)', // Emerald-Blue
    'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)', // Amber-Red
  ];

  loadClasses() {
    this.loading = true;
    this.classService.getClasses(this.schoolId).subscribe({
      next: (res) => {
        if (res.success) {
          this.classes = res.classes.map((c, index) => ({
            ...c,
            grade: c.name, // Mapping backend 'name' to frontend 'grade'
            sections: [],
            color: this.colors[index % this.colors.length], // Assign color from palette
          }));
          this.loadAllSections();
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load classes', err);
        this.loading = false;
      },
    });
  }

  loadAllSections() {
    this.classes.forEach((cls, index) => {
      this.classService.getSections(cls.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.classes[index].sections = res.sections;
          }
        },
        error: (err) =>
          console.error(`Failed to load sections for class ${cls.id}`, err),
      });
    });
  }

  // ---------------------------
  // Derived values
  // ---------------------------
  get filteredClasses(): ClassData[] {
    const q = this.searchQuery.toLowerCase();
    return this.classes.filter(
      (cls) =>
        cls.grade.toLowerCase().includes(q) ||
        cls.sections.some(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            (s.teacher?.toLowerCase().includes(q) ?? false),
        ),
    );
  }

  get totalGrades(): number {
    return this.classes.length;
  }

  get totalSections(): number {
    return this.classes.reduce((s, c) => s + (c.sections?.length || 0), 0);
  }

  get totalStudents(): number {
    return this.classes.reduce(
      (sum, cls) =>
        sum +
        (cls.sections?.reduce(
          (sectionSum, s) => sectionSum + (s.students || 0),
          0,
        ) || 0),
      0,
    );
  }

  get currentGrade(): string {
    if (!this.editingSection) return '';
    return (
      this.classes.find((c) => c.id === this.editingSection!.classId)?.grade ??
      ''
    );
  }

  // ---------------------------
  // Class handlers
  // ---------------------------
  openAddClass() {
    this.editingClass = undefined;
    this.isClassModalOpen = true;
  }

  saveClass(data: any) {
    if (this.editingClass) {
      this.classService
        .updateClass(this.editingClass.id, {
          name: data.grade,
          academic_year: data.academic_year || '2025-26',
        })
        .subscribe({
          next: (res) => {
            if (res.success) {
              this.loadClasses();
            }
            this.isClassModalOpen = false;
          },
          error: (err) => console.error('Failed to update class', err),
        });
    } else {
      this.classService
        .createClass({
          schoolId: this.schoolId,
          name: data.grade,
          academic_year: data.academic_year || '2025-26',
        })
        .subscribe({
          next: (res) => {
            if (res.success) {
              this.loadClasses();
            }
            this.isClassModalOpen = false;
          },
          error: (err) => {
            console.error('Failed to create class', err);
            this.isClassModalOpen = false;
          },
        });
    }
    this.editingClass = undefined;
  }

  deleteClass(id: number) {
    if (
      confirm(
        'Are you sure you want to delete this grade and all its sections?',
      )
    ) {
      this.classService.deleteClass(id).subscribe({
        next: (res) => {
          if (res.success) {
            this.loadClasses();
          }
        },
        error: (err) => console.error('Failed to delete class', err),
      });
    }
  }

  // ---------------------------
  // Section handlers
  // ---------------------------
  addSection(classId: number) {
    this.editingSection = { classId };
    this.isSectionModalOpen = true;
  }

  editSection(classId: number, section: Section) {
    this.editingSection = { classId, section };
    this.isSectionModalOpen = true;
  }

  saveSection(data: any) {
    if (!this.editingSection) return;

    if (this.editingSection.section) {
      this.classService
        .updateSection(this.editingSection.section.id, {
          name: data.name,
        })
        .subscribe({
          next: (res) => {
            if (res.success) {
              this.loadClasses();
            }
            this.isSectionModalOpen = false;
          },
          error: (err) => {
            console.error('Failed to update section', err);
            this.isSectionModalOpen = false;
          },
        });
    } else {
      this.classService
        .createSection({
          classId: this.editingSection.classId,
          name: data.name,
          schoolId: this.schoolId,
        })
        .subscribe({
          next: (res) => {
            if (res.success) {
              this.loadClasses();
            }
            this.isSectionModalOpen = false;
          },
          error: (err) => {
            console.error('Failed to create section', err);
            alert(err.error?.message || 'Failed to create section');
            this.isSectionModalOpen = false;
          },
        });
    }

    this.editingSection = null;
  }

  deleteSection(classId: number, sectionId: number) {
    if (confirm('Are you sure you want to delete this section?')) {
      this.classService.deleteSection(sectionId).subscribe({
        next: (res) => {
          if (res.success) {
            this.loadClasses();
          }
        },
        error: (err) => console.error('Failed to delete section', err),
      });
    }
  }
}
