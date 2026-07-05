import { Component, OnDestroy } from '@angular/core';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { Path_Routes } from '../../../shared/constants/routes.constant';
import { UserRole } from '../../../shared/constants/roles';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-sign-up',
  imports: [
    InputTextModule,
    CardModule,
    ButtonModule,
    CheckboxModule,
    FormsModule,
    ToastModule,
    RouterModule,
    LoaderComponent,
  ],
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.scss',
  providers: [MessageService],
})
export class SignUpComponent implements OnDestroy {
  userName: string = '';
  userEmail: string = '';
  userPhone: string = '';
  userPassword: string = '';
  confirmPassword: string = '';
  showPassword = false;
  showConfirmPassword = false;

  currentStep: number = 1;
  otpSent: boolean = false;
  userOtp: string = '';
  isLoading: boolean = false;

  resendCountdown: number = 30;
  canResendOtp: boolean = false;
  private resendTimer: any;

  constructor(
    private router: Router,
    private messageService: MessageService,
    private authService: AuthenticationService,
    private localStorageService: LocalstorageService,
  ) {}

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

    this.isLoading = true;
    this.authService.sendOtp({ phone: this.userPhone, signup: true }).subscribe(
      (res) => {
        this.isLoading = false;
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
        this.isLoading = false;
        console.log(err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.error,
          life: 3000,
        });
      },
    );
    // Mock sending OTP
  }

  resendOtp() {
    if (!this.canResendOtp) return;

    this.isLoading = true;
    this.authService.sendOtp({ phone: this.userPhone, signup: true }).subscribe(
      (res) => {
        this.isLoading = false;
        if (res) {
          this.startResendTimer();
          this.messageService.add({
            severity: 'success',
            summary: 'OTP Sent',
            detail: 'A new OTP has been sent to your phone number.',
            life: 3000,
          });
        }
      },
      (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.error || 'Failed to resend OTP.',
          life: 3000,
        });
      },
    );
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

    this.isLoading = true;
    this.authService
      .verifyOtp({ phone: this.userPhone, otp: this.userOtp })
      .subscribe(
        (res) => {
          this.isLoading = false;
          if (res.token) {
            this.localStorageService.setItem(LSCONST.TOKEN, res.token);
            this.localStorageService.setItem(LSCONST.USER_DATA, res.user);
            this.localStorageService.setItem(LSCONST.ACCOUNTS, res.accounts);
            const accounts = res.accounts?.filter((a: any) => a.entityId);
            if (accounts.length > 1) {
              this.router.navigate([Path_Routes.ACCOUNT_SELECT], {
                state: { res },
              });
            } else if (accounts.length == 1) {
              const account = accounts[0];
              this.localStorageService.setItem(
                LSCONST.SELECTED_ACCOUNT,
                account,
              );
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
                res.accounts[0] || res.unassigned[0],
              );
              this.router.navigate(['/add-business']);
              this.messageService.add({
                severity: 'success',
                summary: 'Verified',
                detail: 'Phone number verified successfully!',
                life: 3000,
              });
            }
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
          this.isLoading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'IUnable to verify OTP.',
            life: 3000,
          });
        },
      );
  }

  signup() {
    if (this.userPassword !== this.confirmPassword) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Passwords do not match.',
        life: 3000,
      });
      return;
    }

    if (
      !this.userName ||
      !this.userEmail ||
      !this.userPhone ||
      !this.userPassword
    ) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Please fill all the fields.',
        life: 3000,
      });
      return;
    }

    // Connect to API here
    this.messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Registered successfully!',
      life: 3000,
    });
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
