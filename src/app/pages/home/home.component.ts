import { Component, OnInit, signal } from '@angular/core';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { CarouselModule } from 'primeng/carousel';
import { ButtonModule } from 'primeng/button';
import { SubscriptionsComponent } from '../dashboard/subscriptions/subscriptions.component';
import { AttendanceComponent } from '../dashboard/attendance/attendance.component';
import { Router } from '@angular/router';
import { RazorpayService } from '../../shared/services/razorpay.service';
import { LocalstorageService } from '../../shared/services/localstorage.service';
import { LSCONST } from '../../shared/constants/localstorage.constant';
import { Path_Routes } from '../../shared/constants/routes.constant';
import { CommonModule } from '@angular/common';
import { PermissionService } from '../../shared/services/permission.service';
import { OfferDialogComponent } from '../../shared/components/offer-dialog/offer-dialog.component';

@Component({
  selector: 'app-home',
  imports: [
    TabsModule,
    DialogModule,
    CarouselModule,
    ButtonModule,
    SubscriptionsComponent,
    AttendanceComponent,
    CommonModule,
    OfferDialogComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  user: any = {};
  account: any = {};
  menuOpen = signal(false);
  showUpsellModal = signal(false);
  trialAvailable = false;
  availableAccounts: any[] = [];
  offerVisible = true;
  upsellBenefits = [
    {
      title: 'Advanced Analytics',
      description:
        'Get deep insights into student performance and attendance trends.',
      icon: 'pi pi-chart-bar',
    },
    {
      title: 'Priority Support',
      description: '24/7 dedicated support team to help you with any issues.',
      icon: 'pi pi-headphones',
    },
    {
      title: 'Custom Branding',
      description: 'Remove our branding and add your own logo and colors.',
      icon: 'pi pi-palette',
    },
    {
      title: 'Unlimited Students',
      description: 'Remove the cap on the number of students you can manage.',
      icon: 'pi pi-users',
    },
  ];

  responsiveOptions = [
    {
      breakpoint: '1199px',
      numVisible: 3,
      numScroll: 1,
    },
    {
      breakpoint: '991px',
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: '767px',
      numVisible: 1,
      numScroll: 1,
    },
  ];

  constructor(
    private router: Router,
    private razorpayService: RazorpayService,
    private localstorageService: LocalstorageService,
    private permissionService: PermissionService,
  ) {
    this.user = this.localstorageService.getItem(LSCONST.USER_DATA);
    this.account = this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT);
    this.availableAccounts =
      this.localstorageService.getItem(LSCONST.ACCOUNTS) || [];
  }

  ngOnInit(): void {
    this.checkTrial();
    this.checkPermissions();
  }

  toggleMenu() {
    this.menuOpen.update((v) => !v);
  }

  openUpsellModal() {
    this.showUpsellModal.set(true);
  }

  activateTrial() {
    if (!this.trialAvailable) {
      // this.openWhatsApp();
      this.router.navigate([Path_Routes.UPGRADE]);
      return;
    }
    this.showUpsellModal.set(false);
    const payload = {
      partnerId: this.account?.accountId,
      partnerName: this.user?.name,
      partnerEmail: this.user?.email,
      partnerPhone: this.user?.phone,
      placeId: this.account?.entityId,
      placeName: this.account?.name,
      placeType: this.account?.type,
    };
    this.razorpayService.activateTrial(payload).subscribe((res) => {
      this.router.navigate([Path_Routes.HOME]);
      location.reload();
    });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  changeCurrentSelection(account: any) {
    this.localstorageService.setItem(LSCONST.SELECTED_ACCOUNT, account);
    if (account.type == 'LIBRARY') {
      this.localstorageService.setItem(LSCONST.SELECTED_LIB, {
        ...account,
        library_id: account.entityId,
        id: account.entityId,
      });
      location.reload();
    }
    if (account.type == 'SCHOOL') {
      this.router.navigate([Path_Routes.INST_DASHBOARD]);
    }
  }

  private checkTrial() {
    const payload = {
      partnerId: this.account?.accountId,
      partnerName: this.user?.name,
      partnerEmail: this.user?.email,
      partnerPhone: this.user?.phone,
      placeId: this.account?.entityId,
      placeName: this.account?.name,
      placeType: this.account?.type,
    };
    this.razorpayService.trialCheck(payload).subscribe((res) => {
      if (!res || !res.length) {
        this.trialAvailable = true;
      }
    });
  }

  private openWhatsApp() {
    const phone = '919999999999'; // country code + number (no +, no spaces)
    const message = 'Hello, I want to know more about the premium plan';

    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${phone}?text=${encodedMessage}`;

    window.open(url, '_blank');
  }

  private checkPermissions() {
    if (this.account.type == 'SCHOOL') {
      this.router.navigate([Path_Routes.INST_DASHBOARD]);
    } else {
      this.permissionService
        .loadPartnerSubscriptions(true)
        .subscribe((res: any) => {
          if (res) {
            this.router.navigate([Path_Routes.HOME]);
          }
        });
    }
  }
}
