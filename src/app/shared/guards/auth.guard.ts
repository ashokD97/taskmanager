import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthenticationService } from '../services/authentication.service';
import { Path_Routes } from '../constants/routes.constant';

export const authGuard: CanActivateFn = (route, state) => {
  const authenticationService = inject(AuthenticationService);
  const router = inject(Router);

  return authenticationService.isLoggedIn().pipe(
    map((loggedIn) =>
      loggedIn
        ? true
        : router.createUrlTree([router.parseUrl(Path_Routes.EXPLORE)]),
    ),
    catchError((err) => {
      router.navigate([Path_Routes.EXPLORE]);
      return of(false);
    }),
  );
};
