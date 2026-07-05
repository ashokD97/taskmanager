import { Component } from '@angular/core';
import { LocalstorageService } from '../../shared/services/localstorage.service';
import { LSCONST } from '../../shared/constants/localstorage.constant';
import { FormsModule } from '@angular/forms';
import { RazorpayService } from '../../shared/services/razorpay.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, FormsModule, ToastModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  providers: [MessageService],
})
export class SettingsComponent {
  user: any = {};
  account: any = {};
  upgradeModalVisible = false;
  oldLayoutEnabled = false;
  renewLoading = false;
  selectedLibrary: any = {};
  activeTab: string = 'profile';
  isProfileIncomplete: boolean = false;
  profileModalVisible: boolean = false;
  editUser: any = {};

  constructor(
    private localstorageService: LocalstorageService,
    private razorpayService: RazorpayService,
    private messageService: MessageService,
  ) {
    this.user = this.localstorageService.getItem(LSCONST.USER_DATA);
    this.isProfileIncomplete = !this.user?.name || !this.user?.email;
    this.account = this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT);
    const libraries: any[] =
      this.localstorageService.getItem(LSCONST.LIBRARIES) || [];
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) ||
      libraries[0] ||
      {};

    console.log(this.user);
    this.layoutCheck();
  }

  setTab(tab: string) {
    this.activeTab = tab;
  }

  openModal() {
    this.upgradeModalVisible = true;
  }

  closeModal() {
    this.upgradeModalVisible = false;
  }

  openProfileModal() {
    this.editUser = { ...this.user };
    this.profileModalVisible = true;
  }

  closeProfileModal() {
    this.profileModalVisible = false;
  }

  saveProfile() {
    this.user = { ...this.editUser };
    this.localstorageService.setItem(LSCONST.USER_DATA, this.user);
    this.isProfileIncomplete = !this.user?.name || !this.user?.email;
    this.messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Profile updated successfully!',
    });
    this.closeProfileModal();
  }

  getRole(role: string) {
    return (
      {
        BMSP: 'Partner Admin',
        BMSPMIN: 'Admin',
        USER: 'Partner',
      }[role] ?? role
    );
  }

  layoutChange(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.localstorageService.setItem(LSCONST.LAYOUT + this.user?.id, isChecked);
  }

  private layoutCheck() {
    const value: any = this.localstorageService.getItem(
      LSCONST.LAYOUT + this.user?.id,
    );
    this.oldLayoutEnabled = value ? true : false;
  }

  async renewSubscription() {
    this.renewLoading = true;
    try {
      const orderData = {
        partnerId: this.account?.accountId,
        partnerName: this.user?.name,
        partnerEmail: this.user?.email,
        partnerPhone: this.user?.phone,
        placeId: this.account?.entityId,
        placeName: this.account?.name,
        placeType: this.account?.type,
        durationDays: 365,
      };

      this.razorpayService.createOrder(orderData).subscribe({
        next: async (order) => {
          const options = {
            key: order.key_id,
            amount: order.amount,
            currency: order.currency,
            name: 'BMS Partner Portal',
            description: 'Platform Subscription Renewal',
            order_id: order.id,
            prefill: {
              name: this.user?.name,
              email: this.user?.email,
              contact: this.user?.phone,
            },
            theme: {
              color: '#10b981',
            },
          };

          try {
            const response = await this.razorpayService.openCheckout(options);

            this.razorpayService
              .verifyPayment({
                ...response,
                type: 'subscription_renewal',
                libraryId: this.selectedLibrary.id,
              })
              .subscribe({
                next: (res) => {
                  this.renewLoading = false;
                  this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Subscription renewed successfully!',
                  });
                },
                error: (err) => {
                  this.renewLoading = false;
                  this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Payment verification failed.',
                  });
                },
              });
          } catch (err) {
            this.renewLoading = false;
            if ((err as any).status !== 'dismissed') {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Payment failed or was cancelled.',
              });
            }
          }
        },
        error: (err) => {
          this.renewLoading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to initiate renewal. Please try again.',
          });
        },
      });
    } catch (error) {
      this.renewLoading = false;
      console.error('Renewal error:', error);
    }
  }
}
