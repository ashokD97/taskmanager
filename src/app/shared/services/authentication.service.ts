import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ADMIN_URLS, URLS } from '../constants/url.constant';
import { LocalstorageService } from './localstorage.service';
import { LSCONST } from '../constants/localstorage.constant';
import { UserRole } from '../constants/roles';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  constructor(
    private http: HttpClient,
    private localStorageService: LocalstorageService,
  ) {}

  login(data: { email: string; password: string }): Observable<any> {
    return this.http.post(URLS.login, data);
  }

  sendOtp(data: { phone: string; signup?: boolean }): Observable<any> {
    return this.http.post(URLS.sendOtp, data);
  }

  verifyOtp(data: { phone: string; otp: string }): Observable<any> {
    return this.http.post(URLS.verifyOtp, data);
  }

  isLoggedIn() {
    const token = this.localStorageService.getItem(LSCONST.TOKEN);
    return of(token ? true : false);
  }

  getUserRole() {
    const user: any = this.localStorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    return user?.role || '';
  }

  get isAdmin() {
    const userRole = this.getUserRole();
    return userRole === UserRole.ADMIN || userRole === UserRole.BMSADMIN;
  }

  get isPartner() {
    const userRole = this.getUserRole();
    return userRole === UserRole.ADMIN;
  }

  get isSuperAdmin() {
    const userRole = this.getUserRole();
    return userRole === UserRole.BMSADMIN;
  }

  getPhoneNumber(data: any): Observable<any> {
    return this.http.post(URLS.getPhoneNumber, data);
  }

  verifyPortalOtp(phone: string, otp: string): Observable<any> {
    return this.http.get(URLS.verifyPortalOtp + phone + '/' + otp);
  }

  resetPassword(
    email: string,
    newPassword: string,
    phoneNumber: string,
  ): Observable<any> {
    return this.http.post(URLS.resetPassword, {
      email,
      newPassword,
      phoneNumber,
    });
  }

  generatePartnerToken(partnerId: number): Observable<any> {
    return this.http.post(ADMIN_URLS.generatePartnerToken, { partnerId });
  }

  loginAsPartner(token: string, partnerId: string): Observable<any> {
    return this.http.post(ADMIN_URLS.loginAsPartner, { token, partnerId });
  }
}
