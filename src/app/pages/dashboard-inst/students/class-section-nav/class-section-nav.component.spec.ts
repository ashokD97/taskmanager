import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassSectionNavComponent } from './class-section-nav.component';

describe('ClassSectionNavComponent', () => {
  let component: ClassSectionNavComponent;
  let fixture: ComponentFixture<ClassSectionNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClassSectionNavComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClassSectionNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
