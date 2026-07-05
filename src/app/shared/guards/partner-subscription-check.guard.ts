import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { PermissionService } from '../services/permission.service';
import { Path_Routes } from '../constants/routes.constant';
import { LocalstorageService } from '../services/localstorage.service';
import { LSCONST } from '../constants/localstorage.constant';

export const partnerSubscriptionCheckGuard: CanActivateFn = (route, state) => {
  // Use inject() to get services instead of constructor injection
  const permissionService = inject(PermissionService);
  const router = inject(Router);
  const localstorageService = inject(LocalstorageService);

  // The guard must wait for the permissions to be loaded (HTTP call on reload)
  return permissionService.loadPartnerSubscriptions().pipe(
    map((isLoaded) => {
      // 1. Check if the permissions loading was successful (e.g., not a 401 error)
      if (!isLoaded) {
        // Redirect to login if the service load failed
        router.navigate(['/explore']);
        return false;
      }
      const account: any = localstorageService.getItem(
        LSCONST.SELECTED_ACCOUNT,
      );
      if (account.type == 'SCHOOL') {
        return true;
      }
      // 2. Check the specific permission
      const hasSubscription = permissionService.hasSubscription();

      if (!hasSubscription) {
        console.warn(`Access denied. Missing subscription.`);
        permissionService.unauthorizedCheck(true);
        // Redirect to an unauthorized page if permission is missing
        router.navigate([Path_Routes.HOME_FREE]);
      }

      return hasSubscription;
    }),
  );
};
