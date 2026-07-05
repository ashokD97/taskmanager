import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchoolHeroBannerComponent } from './school-hero-banner.component';

describe('SchoolHeroBannerComponent', () => {
  let component: SchoolHeroBannerComponent;
  let fixture: ComponentFixture<SchoolHeroBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchoolHeroBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SchoolHeroBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
