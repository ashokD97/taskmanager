import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceTrendChartComponent } from './attendance-trend-chart.component';

describe('AttendanceTrendChartComponent', () => {
  let component: AttendanceTrendChartComponent;
  let fixture: ComponentFixture<AttendanceTrendChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttendanceTrendChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttendanceTrendChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
