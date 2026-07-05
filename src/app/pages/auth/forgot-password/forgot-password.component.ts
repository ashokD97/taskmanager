import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { Path_Routes } from '../../../shared/constants/routes.constant';
import { MessageModule } from 'primeng/message';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { Toast } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { PasswordModule } from 'primeng/password';

@Component({
  selector: 'app-forgot-password',
  imports: [
    FormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    MessageModule,
    Toast,
    CommonModule,
    PasswordModule,
  ],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  providers: [MessageService],
})
export class ForgotPasswordComponent {
  userEmail = '';
  userOtp = '';
  phoneNumber = '';
  newPassword = '';
  confirmPassword = '';
  showOtpInput = false;
  showResetPasswordInput = false;
  showNewPassword = false;
  showConfirmPassword = false;

  constructor(
    private router: Router,
    private authService: AuthenticationService,
    private messageService: MessageService
  ) {}

  sendOtp() {
    this.authService.getPhoneNumber({ userEmail: this.userEmail }).subscribe(
      (response) => {
        if (response.message) {
          this.showOtpInput = true;
          this.phoneNumber = response.phone;
        }
      },
      (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.error?.error || 'Something went wrong',
        });
      }
    );
  }

  verifyOtp() {
    this.authService.verifyPortalOtp(this.phoneNumber, this.userOtp).subscribe(
      (response) => {
        if (response.message) {
          this.showOtpInput = false;
          this.showResetPasswordInput = true;
        }
      },
      (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.error?.error || 'Something went wrong',
        });
      }
    );
  }

  resetPassword() {
    if (
      !this.newPassword ||
      !this.confirmPassword ||
      this.newPassword !== this.confirmPassword ||
      !this.isValidPassword(this.newPassword)
    ) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Please enter valid passwords.',
      });
      return;
    }
    this.authService
      .resetPassword(this.userEmail, this.newPassword, this.phoneNumber)
      .subscribe(
        (response) => {
          if (response.message) {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Password reset successfully.',
            });
            this.showResetPasswordInput = false;
            this.goToLogin();
          }
        },
        (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.error?.error || 'Something went wrong',
          });
        }
      );
  }

  isValidPassword(password: string): boolean {
    // At least 8 chars, one number, one special char
    return /^(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/.test(
      password
    );
  }

  checkValidEmail(email: string): boolean {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    return emailPattern.test(email);
  }

  goToLogin() {
    this.router.navigate([Path_Routes.LOGIN]);
  }
}
