import { LocalstorageService } from './../shared/services/localstorage.service';
import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Menubar } from 'primeng/menubar';
import { BadgeModule } from 'primeng/badge';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Menu } from 'primeng/menu';
import { PanelModule } from 'primeng/panel';
import { LSCONST } from '../shared/constants/localstorage.constant';
import { Path_Routes } from '../shared/constants/routes.constant';
import { ButtonModule } from 'primeng/button';
import { AuthenticationService } from '../shared/services/authentication.service';
import { UnauthorizedComponent } from '../shared/components/unauthorized/unauthorized.component';
import { PermissionService } from '../shared/services/permission.service';
import { OfferDialogComponent } from '../shared/components/offer-dialog/offer-dialog.component';
import { TourService, TourStep } from '../shared/services/tour.service';
import { effect, ElementRef, ViewChild } from '@angular/core';
import { TrialActivationModalComponent } from '../shared/components/trial-activation-modal/trial-activation-modal.component';
@Component({
  selector: 'app-layout',
  imports: [
    Menubar,
    BadgeModule,
    AvatarModule,
    InputTextModule,
    CommonModule,
    RouterModule,
    Menu,
    PanelModule,
    ButtonModule,
    UnauthorizedComponent,
    OfferDialogComponent,
    TrialActivationModalComponent,
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {
  items: MenuItem[] | undefined;
  profileItems: MenuItem[] | undefined;
  name = '';
  expanded = true;
  selectedAccount: any = {};
  isSchool = false;
  hasTrial = false;
  trialData: any = {};
  trialDays = 0;
  offerVisible = true;

  currentStep: TourStep | null = null;
  popupPosition = { top: 0, left: 0 };
  private highlightedElement: HTMLElement | null = null;
  constructor(
    private router: Router,
    private localstorageService: LocalstorageService,
    private authService: AuthenticationService,
    private permissionService: PermissionService,
    public tourService: TourService,
  ) {
    effect(() => {
      const isActive = this.tourService.isActive$();
      const index = this.tourService.currentStepIndex$();

      if (isActive && index !== null) {
        this.updateTourStep();
      } else {
        this.clearHighlight();
        this.currentStep = null;
      }
    });

    const userData: any = this.localstorageService.getItem(LSCONST.USER_DATA);
    this.name = userData.name || '';
    this.selectedAccount = this.localstorageService.getItem(
      LSCONST.SELECTED_ACCOUNT,
    );
    this.isSchool =
      this.selectedAccount && this.selectedAccount?.type == 'SCHOOL';
  }

  ngOnInit() {
    if (this.isSchool) {
      this.items = [
        {
          label: 'Dashboard',
          icon: 'pi pi-home',
          path: Path_Routes.INST_DASHBOARD,
        },
        {
          label: 'Students',
          icon: 'pi pi-users',
          path: Path_Routes.STUDENTS,
        },
        {
          label: 'Classes',
          icon: 'pi pi-th-large',
          path: Path_Routes.CLASSES,
        },
        {
          label: 'Staff',
          icon: 'pi pi-user-plus',
          path: Path_Routes.STAFF,
        },
        {
          label: 'Attendance',
          icon: 'pi pi-qrcode',
          path: Path_Routes.SCHOOL_ATTENDANCE,
        },
        {
          label: 'Store',
          icon: 'pi pi-shop',
          path: Path_Routes.SCHOOL_STORE,
        },
      ];
    } else {
      if (this.isAdmin) {
        this.items = [
          {
            label: 'Payments',
            icon: 'pi pi-wallet',
            path: '/bmsmin/payments',
          },
          {
            label: 'Notifications',
            icon: 'pi pi-bell',
            path: '/bmsmin/notifications',
          },
          {
            label: 'Partners',
            icon: 'pi pi-user-plus',
            path: '/bmsmin/partners',
          },
          {
            label: 'Subscriptions',
            icon: 'pi pi-user-plus',
            path: '/bmsmin/partner-subscriptions',
          },
          {
            label: 'Users',
            icon: 'pi pi-users',
            path: '/bmsmin/users',
          },
          {
            label: 'Library Details',
            icon: 'pi pi-building-columns',
            path: '/bmsmin/library-slots',
          },
          {
            label: 'Analytics',
            icon: 'pi pi-chart-line',
            path: '/bmsmin/analytics',
          },
          {
            label: 'Courses',
            icon: 'pi pi-book',
            path: '/bmsmin/courses',
          },
          {
            label: 'Devices',
            icon: 'pi pi-tablet',
            path: '/bmsmin/devices',
          },
          {
            label: 'Reviews',
            icon: 'pi pi-star',
            path: '/bmsmin/review',
          },
        ];
      } else {
        this.items = [
          {
            label: 'All Features',
            icon: 'pi pi-star',
            path: Path_Routes.ALL_FEATURES,
          },
          {
            label: 'FAQ',
            icon: 'pi pi-question-circle',
            path: Path_Routes.FAQ,
          },
          {
            label: 'Dashboard',
            icon: 'pi pi-home',
            path: Path_Routes.HOME,
          },
          {
            label: 'Payments',
            icon: 'pi pi-indian-rupee',
            path: Path_Routes.LIBRARY_PAYMENTS,
          },
          {
            label: 'Seatings',
            icon: 'pi pi-shop',
            path: Path_Routes.SEATINGS,
          },
          {
            label: 'Subscriptions',
            icon: 'pi pi-calendar-clock',
            path: Path_Routes.SUBSCRIPTIONS,
          },
          {
            label: 'Notes',
            icon: 'pi pi-clipboard',
            path: Path_Routes.ALL_NOTES,
          },
          {
            label: 'Pricing & Offers',
            icon: 'pi pi-percentage',
            path: Path_Routes.PRICINGOFFERS,
          },
          {
            label: 'Print Orders',
            icon: 'pi pi-print',
            path: Path_Routes.PRINT_ORDERS,
          },
          {
            label: 'Attendance',
            icon: 'pi pi-qrcode',
            path: Path_Routes.ATTENDANCE,
          },
          {
            label: 'Members',
            icon: 'pi pi-users',
            path: Path_Routes.MEMBERS,
          },
          {
            label: 'Communication',
            icon: 'pi pi-envelope',
            path: Path_Routes.COMMUNICATION,
          },
          {
            label: 'Complaints',
            icon: 'pi pi-envelope',
            path: Path_Routes.COMPLAINTS,
          },
          {
            label: 'Manage Features',
            icon: 'pi pi-sliders-h',
            path: Path_Routes.MANAGE_FEATURES,
          },
        ];
      }
    }

    this.profileItems = [
      {
        label: 'Settings',
        items: [
          {
            label: 'Settings',
            icon: 'pi pi-cog',
            command: () => {
              this.router.navigate(['/settings']);
            },
          },
          {
            label: 'Logout',
            icon: 'pi pi-sign-out',
            command: () => {
              localStorage.clear();
              this.router.navigate(['/login']);
            },
          },
        ],
      },
    ];
    this.trialCheck();
    const isMobile = window.innerWidth < 768;
    if (this.tourService.tourEnabled && !isMobile) {
      this.tourService.startTour();
      this.tourService.tourEnabled = false;
    }
  }

  logout() {
    localStorage.clear();
    this.permissionService.clearPermissionsAndSubscriptions();
    this.router.navigate(['/login']);
  }

  get isAdmin() {
    return this.authService.isSuperAdmin;
  }

  trialDaysRemaining() {
    if (!this.trialData?.subscription_end_date) return 0;
    const end = new Date(this.trialData.subscription_end_date);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }

  upgradePlan() {
    this.router.navigate([Path_Routes.UPGRADE]);
  }

  private trialCheck() {
    const data = this.permissionService.hasTrial();
    const subs = this.permissionService.hasPro();
    console.log(subs);
    if (data && data.length && !subs.length) {
      this.hasTrial = true;
      this.trialData = data[0];
      this.trialDays = this.trialDaysRemaining();
    }
  }

  getTourId(label: any): string {
    const idMap: { [key: string]: string } = {
      Dashboard: 'tour-dashboard',
      Payments: 'tour-payments',
      Seatings: 'tour-seatings',
      Subscriptions: 'tour-subscriptions',
      'Pricing & Offers': 'tour-pricing',
      Attendance: 'tour-attendance',
    };
    return idMap[label] || 'tour-unknown';
  }

  private updateTourStep() {
    const step = this.tourService.getCurrentStep();
    if (!step) return;

    this.currentStep = step;

    // Use setTimeout to ensure the DOM has updated
    setTimeout(() => {
      this.clearHighlight();
      const element = document.getElementById(step.targetId);

      if (element) {
        element.classList.add('tour-highlight');
        this.highlightedElement = element;

        const rect = element.getBoundingClientRect();
        this.popupPosition = {
          top: rect.top,
          left: rect.left + rect.width + 20, // Position to the right of the element
        };
      }
    }, 0);
  }

  private clearHighlight() {
    if (this.highlightedElement) {
      this.highlightedElement.classList.remove('tour-highlight');
      this.highlightedElement = null;
    }
  }
}
