import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { LocalstorageService } from '../services/localstorage.service';
import { LSCONST } from '../constants/localstorage.constant';
import { BUSINESS_TYPES } from '../constants/app.constant';

export const dashboardGuard: CanActivateFn = (route, state) => {
  const localStorageService = inject(LocalstorageService);
  const account: any = localStorageService.getItem(LSCONST.SELECTED_ACCOUNT);
  if (account.type == BUSINESS_TYPES.SCHOOl) {
    return true;
  }
  return false;
};
