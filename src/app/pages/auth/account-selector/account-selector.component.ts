import { Component } from '@angular/core';
import { trigger, style, animate, transition } from '@angular/animations';
import { AccountCardComponent } from './account-card/account-card.component';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { UserRole } from '../../../shared/constants/roles';
import { Path_Routes } from '../../../shared/constants/routes.constant';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { PermissionService } from '../../../shared/services/permission.service';
import { map } from 'rxjs';

@Component({
  selector: 'app-account-selector',
  templateUrl: './account-selector.component.html',
  styleUrls: ['./account-selector.component.scss'],
  animations: [
    trigger('fadeDown', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate(
          '300ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
    ]),
    trigger('fadeUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate(
          '300ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
    ]),
    trigger('fade', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 })),
      ]),
    ]),
  ],
  imports: [AccountCardComponent, ButtonModule],
})
export class AccountSelectorComponent {
  accounts: any[] = [];
  user: any = {};

  constructor(
    private router: Router,
    private localStorageService: LocalstorageService,
    private authService: AuthenticationService,
    private permissionService: PermissionService,
  ) {
    const nav = this.router.getCurrentNavigation();
    const result = nav?.extras.state?.['result'];
    this.accounts = result?.accounts;
    this.user = result?.user;
  }

  handleAccountSelect(account: any) {
    // const account = this.accounts.find((a) => a.entityId == accountId);
    this.localStorageService.setItem(LSCONST.SELECTED_ACCOUNT, account);
    if (account && account.type == 'LIBRARY') {
      this.localStorageService.setItem(LSCONST.SELECTED_LIB, {
        ...account,
        library_id: account.entityId,
        id: account.entityId,
      });
      this.permissionService
        .loadPartnerSubscriptions(true)
        .pipe(
          map((isLoaded) => {
            // 1. Check if the permissions loading was successful (e.g., not a 401 error)
            if (!isLoaded) {
              // Redirect to login if the service load failed
              this.router.navigate(['/login']);
              return false;
            }

            // 2. Check the specific permission
            const hasSubscription = this.permissionService.hasSubscription();

            if (!hasSubscription) {
              console.warn(`Access denied. Missing subscription.`);
              this.permissionService.unauthorizedCheck(true);
              // Redirect to an unauthorized page if permission is missing
              this.router.navigate([Path_Routes.HOME_FREE]);
            } else {
              this.permissionService.loadPermissions(true).subscribe();
              const route = this.getRoute();
              this.router.navigate([route]);
            }
            return true;
          }),
        )
        .subscribe();
    } else if (account && account.type == 'SCHOOL') {
      this.router.navigate([Path_Routes.INST_DASHBOARD]);
    }
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  private getRoute() {
    const role = this.authService.getUserRole();
    switch (role) {
      case UserRole.ADMIN:
        return Path_Routes.HOME;
      case UserRole.BMSADMIN:
        return Path_Routes.ADMIN;
      case UserRole.BMSRM:
        return Path_Routes.RM;
    }
    return false;
  }
}
