import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeatingsComponent } from './seatings.component';

describe('SeatingsComponent', () => {
  let component: SeatingsComponent;
  let fixture: ComponentFixture<SeatingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeatingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeatingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
