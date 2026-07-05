import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PricingAndOffersComponent } from './pricing-and-offers.component';

describe('PricingAndOffersComponent', () => {
  let component: PricingAndOffersComponent;
  let fixture: ComponentFixture<PricingAndOffersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PricingAndOffersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PricingAndOffersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
