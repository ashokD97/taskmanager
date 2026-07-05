import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, Observable, of, Subject, switchMap, tap } from 'rxjs';
import { Router } from '@angular/router';
import { LocalstorageService } from './localstorage.service';
import { LSCONST } from '../constants/localstorage.constant';

@Injectable({
  providedIn: 'root',
})
export class PermissionService {
  private permissions: string[] | null = null; // null = not loaded yet
  private subscriptions: any[] | null = null;
  private isPermissionsLoaded = false;
  private isSubscriptionsLoaded = false;
  private UnauthorizedSubject = new Subject();
  UnauthorizedCheck$ = this.UnauthorizedSubject.asObservable();

  // NOTE: You'll need to define your API endpoint here
  private readonly PERMISSIONS_API = '/bmsmin/permissions';
  private readonly PARTNER_PLAN = '/partner/partner-subscriptions';

  constructor(
    private http: HttpClient,
    private localstorage: LocalstorageService,
  ) {}

  private router = inject(Router);

  /**
   * Fetches permissions from the API if not already loaded (e.g., on a page reload).
   */
  loadPermissions(librarySelectionChanged?: boolean): Observable<boolean> {
    if (
      !librarySelectionChanged &&
      this.isPermissionsLoaded &&
      this.permissions !== null
    ) {
      // Permissions are already loaded
      return of(true);
    }

    const token = this.localstorage.getItem(LSCONST.TOKEN);
    if (!token) {
      return of(true);
    }

    const user: any = this.localstorage.getItem(LSCONST.USER_DATA);
    const library: any = this.localstorage.getItem(LSCONST.SELECTED_ACCOUNT);
    const selectedAccount: any = this.localstorage.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    const isSchoolSelected =
      selectedAccount && selectedAccount.type == 'SCHOOL';
    // Assume a valid token is sent with this request (handled by an HttpInterceptor)
    return isSchoolSelected
      ? of(true)
      : this.http
          .post<any>(this.PERMISSIONS_API, {
            userId: library?.accountId,
            email: user?.email,
            placeId: library?.entityId,
          })
          .pipe(
            tap((permissions) => {
              this.permissions =
                permissions?.data.permissions.map((p: any) => p.categoryCode) ||
                [];
              this.isPermissionsLoaded = true;
            }),
            // Return true to indicate the permissions API call was successful
            switchMap(() => of(true)),
            catchError((error) => {
              console.error('Failed to load permissions:', error);
              this.permissions = null;
              this.isPermissionsLoaded = true; // Mark as checked, even if failed
              // Handle unauthorized (e.g., redirect to login)
              this.localstorage.clear();
              this.router.navigate(['/login']);
              return of(true); // Signal that the load failed but app can continue (to login)
            }),
          );
  }

  /**
   * Fetches partner subscriptions from the API if not already loaded (e.g., on a page reload).
   */
  loadPartnerSubscriptions(
    librarySelectionChanged?: boolean,
  ): Observable<boolean> {
    if (!librarySelectionChanged && this.isSubscriptionsLoaded) {
      // Permissions are already loaded
      return of(true);
    }

    const token = this.localstorage.getItem(LSCONST.TOKEN);
    if (!token) {
      return of(true);
    }

    const user: any = this.localstorage.getItem(LSCONST.USER_DATA);
    const library: any = this.localstorage.getItem(LSCONST.SELECTED_ACCOUNT);
    const selectedAccount: any = this.localstorage.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    const isSchoolSelected =
      selectedAccount && selectedAccount.type == 'SCHOOL';
    // Assume a valid token is sent with this request (handled by an HttpInterceptor)
    return isSchoolSelected
      ? of(true)
      : this.http
          .post<any>(this.PARTNER_PLAN, {
            userId: library?.accountId,
            email: user?.email,
            placeId: library?.entityId,
          })
          .pipe(
            tap((subscriptions) => {
              this.subscriptions =
                subscriptions?.filter((p: any) => p.status) || [];
              this.isSubscriptionsLoaded = true;
            }),
            // Return true to indicate the permissions API call was successful
            switchMap(() => of(true)),
            catchError((error) => {
              console.error('Failed to load partner subscriptions:', error);
              this.permissions = null;
              this.isSubscriptionsLoaded = true; // Mark as checked, even if failed
              // Handle unauthorized (e.g., redirect to login)
              this.localstorage.clear();
              this.router.navigate(['/login']);
              return of(true); // Signal that the load failed but app can continue (to login)
            }),
          );
  }

  /**
   * Checks if the user has a specific required permission.
   */
  hasPermission(requiredPermission: string): boolean {
    if (!this.permissions) {
      // If permissions haven't been loaded yet, return false (or throw an error)
      return false;
    }
    return this.permissions.includes(requiredPermission);
  }

  hasSubscription(): boolean {
    if (!this.subscriptions) {
      // If subscriptions haven't been loaded yet, return false (or throw an error)
      return false;
    }
    return this.subscriptions.length ? true : false;
  }

  hasTrial(): any[] {
    if (!this.subscriptions) {
      // If subscriptions haven't been loaded yet, return false (or throw an error)
      return [];
    }
    console.log(this.subscriptions);
    const trial = this.subscriptions.filter((s) => !s.plan_id);
    return trial;
  }

  hasPro(): any[] {
    if (!this.subscriptions) {
      // If subscriptions haven't been loaded yet, return false (or throw an error)
      return [];
    }
    console.log(this.subscriptions);
    const trial = this.subscriptions.filter((s) => s.plan_id);
    return trial;
  }

  unauthorizedCheck(value: boolean) {
    this.UnauthorizedSubject.next(value);
  }

  clearPermissionsAndSubscriptions() {
    this.permissions = [];
    this.subscriptions = [];
    this.isSubscriptionsLoaded = false;
    this.isPermissionsLoaded = false;
  }
}
