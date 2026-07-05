import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceInsightsComponent } from './attendance-insights.component';

describe('AttendanceInsightsComponent', () => {
  let component: AttendanceInsightsComponent;
  let fixture: ComponentFixture<AttendanceInsightsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttendanceInsightsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttendanceInsightsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
