import { Component, OnDestroy, OnInit } from '@angular/core';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Path_Routes } from '../../../shared/constants/routes.constant';
import { FormsModule } from '@angular/forms';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { UserRole } from '../../../shared/constants/roles';

@Component({
  selector: 'app-login',
  imports: [
    InputTextModule,
    CardModule,
    ButtonModule,
    CheckboxModule,
    FormsModule,
    ToastModule,
    RouterModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  providers: [MessageService],
})
export class LoginComponent implements OnInit, OnDestroy {
  userEmail: string = '';
  userPassword: string = '';
  userPhone: string = '';
  userOtp: string = '';
  showPassword = false;
  loginMode: 'email' | 'phone' = 'email';
  otpSent: boolean = false;
  resendCountdown: number = 30;
  canResendOtp: boolean = false;
  private resendTimer: any;
  isAutoLoggingIn = false;

  constructor(
    private authService: AuthenticationService,
    private router: Router,
    private route: ActivatedRoute,
    private localStorageService: LocalstorageService,
    private messageService: MessageService,
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      const token = params['token'];
      const partnerId = params['partnerId'];
      if (token && partnerId) {
        this.isAutoLoggingIn = true;
        this.authService.loginAsPartner(token, partnerId).subscribe({
          next: (res) => {
            if (res.token) {
              console.log('Partner data :', res);
              this.handleLoginSuccess(res);
            } else {
              this.isAutoLoggingIn = false;
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Auto login failed. Invalid data.',
              });
            }
          },
          error: () => {
            this.isAutoLoggingIn = false;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Auto login failed. Link may be expired.',
            });
          },
        });
      }
    });
  }

  ngOnDestroy() {
    this.clearResendTimer();
  }

  startResendTimer() {
    this.resendCountdown = 30;
    this.canResendOtp = false;
    this.clearResendTimer();
    this.resendTimer = setInterval(() => {
      this.resendCountdown--;
      if (this.resendCountdown <= 0) {
        this.canResendOtp = true;
        this.clearResendTimer();
      }
    }, 1000);
  }

  clearResendTimer() {
    if (this.resendTimer) {
      clearInterval(this.resendTimer);
      this.resendTimer = null;
    }
  }

  sendOtp() {
    if (!this.userPhone || this.userPhone.length < 10) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Please enter a valid phone number.',
        life: 3000,
      });
      return;
    }

    this.authService.sendOtp({ phone: this.userPhone }).subscribe(
      (res) => {
        if (res) {
          this.otpSent = true;
          this.startResendTimer();
          this.messageService.add({
            severity: 'success',
            summary: 'OTP Sent',
            detail: 'OTP has been sent to your phone number.',
            life: 3000,
          });
        }
      },
      (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.error || 'Failed to send OTP.',
          life: 3000,
        });
      },
    );
  }

  resendOtp() {
    if (!this.canResendOtp) return;
    this.sendOtp();
  }

  verifyOtp() {
    if (!this.userOtp || this.userOtp.length !== 6) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Please enter a valid 6-digit OTP.',
        life: 3000,
      });
      return;
    }

    this.authService
      .verifyOtp({ phone: this.userPhone, otp: this.userOtp })
      .subscribe(
        (res) => {
          if (res.token) {
            this.handleLoginSuccess(res);
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Invalid OTP. Please try again.',
              life: 3000,
            });
          }
        },
        (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Unable to verify OTP.',
            life: 3000,
          });
        },
      );
  }

  login() {
    const data = {
      email: this.userEmail,
      password: this.userPassword,
    };
    this.authService.login(data).subscribe(
      (result) => {
        if (result.token) {
          this.handleLoginSuccess(result);
        } else {
          alert('Please login using valid credentials.');
        }
      },
      (error: HttpErrorResponse) => {
        if (error.status == HttpStatusCode.BadRequest) {
          this.messageService.add({
            severity: 'error',
            summary: 'Login failed',
            detail: 'Incorrect username or password.',
            life: 3000,
          });
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Unexpected Error',
            detail: 'Something went wrong. Please try again later.',
            life: 3000,
          });
        }
      },
    );
  }

  private handleLoginSuccess(result: any) {
    this.localStorageService.setItem(LSCONST.TOKEN, result.token);
    this.localStorageService.setItem(LSCONST.USER_DATA, result.user);
    this.localStorageService.setItem(LSCONST.ACCOUNTS, result.accounts);

    const accounts = result.accounts?.filter((a: any) => a.entityId);
    if (accounts && accounts.length > 1) {
      this.router.navigate([Path_Routes.ACCOUNT_SELECT], {
        state: { result },
      });
    } else if (accounts && accounts.length == 1) {
      const account = accounts[0];
      this.localStorageService.setItem(LSCONST.SELECTED_ACCOUNT, account);
      if (account.type == 'LIBRARY') {
        this.localStorageService.setItem(LSCONST.SELECTED_LIB, {
          ...account,
          library_id: account.entityId,
          id: account.entityId,
        });
        const route = this.getRoute();
        this.router.navigate([route]);
      } else if (account.type == 'SCHOOL') {
        this.router.navigate([Path_Routes.INST_DASHBOARD]);
      }
    } else {
      this.localStorageService.setItem(
        LSCONST.SELECTED_ACCOUNT,
        result.accounts?.[0] || result.unassigned?.[0],
      );
      this.router.navigate(['/add-business']);
    }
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

  forgotPassword() {
    this.router.navigate([Path_Routes.FORGOT_PASS]);
  }
}
