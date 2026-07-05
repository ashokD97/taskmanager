import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-class-section-nav',
  imports: [],
  templateUrl: './class-section-nav.component.html',
  styleUrl: './class-section-nav.component.scss',
})
export class ClassSectionNavComponent {
  @Input() selectedClass = '';
  @Input() selectedSection = '';

  @Output() classChange = new EventEmitter<string>();
  @Output() sectionChange = new EventEmitter<string>();

  @Input() classes: any[] = [];
  @Input() sections: any[] = [];

  selectClass(cls: any) {
    this.classChange.emit(cls.name);
  }

  selectSection(section: any) {
    this.sectionChange.emit(section.name);
  }
}
