import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { inject } from '@angular/core';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const token = getToken();
  const router = inject(Router);
  return next(
    req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`),
      url: `${req.url.includes('http') ? '' : environment.baseUrl}${req.url}`,
    })
  ).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};

const getToken = () => {
  const encodedKey = btoa('token');
  const encodedValue = localStorage.getItem(encodedKey);
  if (encodedValue) {
    const decodedValue = JSON.parse(atob(encodedValue));
    return decodedValue;
  }
  return null;
};
