import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchoolStoreComponent } from './school-store.component';

describe('SchoolStoreComponent', () => {
  let component: SchoolStoreComponent;
  let fixture: ComponentFixture<SchoolStoreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchoolStoreComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SchoolStoreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
