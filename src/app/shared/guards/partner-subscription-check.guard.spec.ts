import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { partnerSubscriptionCheckGuard } from './partner-subscription-check.guard';

describe('partnerSubscriptionCheckGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => partnerSubscriptionCheckGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
