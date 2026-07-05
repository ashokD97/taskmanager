import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffStatsComponent } from './staff-stats.component';

describe('StaffStatsComponent', () => {
  let component: StaffStatsComponent;
  let fixture: ComponentFixture<StaffStatsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffStatsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaffStatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
