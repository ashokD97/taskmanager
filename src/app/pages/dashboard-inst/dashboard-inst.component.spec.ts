import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardInstComponent } from './dashboard-inst.component';

describe('DashboardInstComponent', () => {
  let component: DashboardInstComponent;
  let fixture: ComponentFixture<DashboardInstComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardInstComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardInstComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
