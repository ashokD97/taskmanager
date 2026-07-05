import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { permissionsCheckGuard } from './permissions-check.guard';

describe('permissionsCheckGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => permissionsCheckGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
