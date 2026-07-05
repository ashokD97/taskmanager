import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LibraryPaymentsComponent } from './library-payments.component';

describe('LibraryPaymentsComponent', () => {
  let component: LibraryPaymentsComponent;
  let fixture: ComponentFixture<LibraryPaymentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibraryPaymentsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LibraryPaymentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
