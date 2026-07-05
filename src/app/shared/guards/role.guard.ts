import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';
import { UserRole } from '../constants/roles';
import { Path_Routes } from '../constants/routes.constant';

export const roleGuard: CanActivateFn = (route, state) => {
  const authenticationService = inject(AuthenticationService);
  const router = inject(Router);
  const roles = route.data?.['roles'] || [];
  const userRole = authenticationService.getUserRole();
  // If user is BMSADMIN and trying to access anything outside /admin path
  if (
    userRole === UserRole.BMSADMIN &&
    !state.url.startsWith(`/${Path_Routes.ADMIN}`)
  ) {
    router.navigate([Path_Routes.ADMIN]);
    return false;
  }

  // Role-based access control
  if (roles.length > 0 && !roles.includes(userRole)) {
    console.log('User role is not allowed for this route');

    switch (userRole) {
      case UserRole.ADMIN:
        router.navigate([Path_Routes.HOME]);
        return false;

      case UserRole.BMSRM:
        router.navigate([Path_Routes.RM]);
        return false;

      case UserRole.BMSADMIN:
        router.navigate([Path_Routes.ADMIN]);
        return false;

      default:
        router.navigate([Path_Routes.LOGIN]);
        return false;
    }
  }

  return true;
};
