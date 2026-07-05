import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassWiseChartComponent } from './class-wise-chart.component';

describe('ClassWiseChartComponent', () => {
  let component: ClassWiseChartComponent;
  let fixture: ComponentFixture<ClassWiseChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClassWiseChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClassWiseChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
