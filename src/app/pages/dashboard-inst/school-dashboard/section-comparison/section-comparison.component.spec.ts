import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionComparisonComponent } from './section-comparison.component';

describe('SectionComparisonComponent', () => {
  let component: SectionComparisonComponent;
  let fixture: ComponentFixture<SectionComparisonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SectionComparisonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SectionComparisonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
