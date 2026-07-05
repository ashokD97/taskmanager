import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { map, tap } from 'rxjs';
import { PermissionService } from '../services/permission.service';

// Define the functional guard
export const permissionsCheckGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
) => {
  // Use inject() to get services instead of constructor injection
  const permissionService = inject(PermissionService);
  const router = inject(Router);

  // Get the required permission key from the route definition
  const requiredPermission = route.data['permission'] as string;

  if (!requiredPermission) {
    console.warn(
      'Route is missing a required permission key. Allowing access.',
    );
    return true;
  }

  // The guard must wait for the permissions to be loaded (HTTP call on reload)
  return permissionService.loadPermissions().pipe(
    map((isLoaded) => {
      // 1. Check if the permissions loading was successful (e.g., not a 401 error)
      if (!isLoaded) {
        // Redirect to login if the service load failed
        router.navigate(['/explore']);
        return false;
      }

      // 2. Check the specific permission
      const hasPermission = permissionService.hasPermission(requiredPermission);

      if (!hasPermission) {
        console.warn(
          `Access denied. Missing permission: ${requiredPermission}`,
        );
        permissionService.unauthorizedCheck(true);
        // Redirect to an unauthorized page if permission is missing
        router.navigate(['/unauthorized']);
      }

      return hasPermission;
    }),
  );
};
