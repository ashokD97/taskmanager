import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { LoginComponent } from './pages/auth/login/login.component';
import { authGuard } from './shared/guards/auth.guard';
import { Path_Routes } from './shared/constants/routes.constant';
import { SeatingsComponent } from './pages/dashboard/seatings/seatings.component';
import { ProfileComponent } from './pages/dashboard/profile/profile.component';
import { AdminComponent } from './pages/admin/admin.component';
import { roleGuard } from './shared/guards/role.guard';
import { UserRole } from './shared/constants/roles';
import { PaymentsComponent } from './pages/admin/payments/payments.component';
import { NotificationsComponent } from './pages/admin/notifications/notifications.component';
import { UsersComponent } from './pages/admin/users/users.component';
import { PrintOrdersComponent } from './pages/dashboard/print-orders/print-orders.component';
import { LibraryDetailsComponent } from './pages/admin/library-details/library-details.component';
import { ExecutiveComponent } from './pages/executive/executive.component';
import { ForgotPasswordComponent } from './pages/auth/forgot-password/forgot-password.component';
import { CoursesComponent } from './pages/admin/courses/courses.component';
import { AnalyticsComponent } from './pages/admin/analytics/analytics.component';
import { DevicesComponent } from './pages/admin/devices/devices.component';
import { AttendanceComponent } from './pages/dashboard/attendance/attendance.component';
import { ReviewComponent } from './pages/admin/review/review.component';
import { LibraryPaymentsComponent } from './pages/dashboard/library-payments/library-payments.component';
import { AllNotesComponent } from './pages/dashboard/all-notes/all-notes.component';
import { PartnersComponent } from './pages/admin/partners/partners.component';
import { UserPermissions } from './shared/constants/permissions.constant';
import { permissionsCheckGuard } from './shared/guards/permissions-check.guard';
import { SettingsComponent } from './pages/settings/settings.component';
import { SubscriptionsComponent } from './pages/dashboard/subscriptions/subscriptions.component';
import { DashboardInstComponent } from './pages/dashboard-inst/dashboard-inst.component';
import { AccountSelectorComponent } from './pages/auth/account-selector/account-selector.component';
import { dashboardGuard } from './shared/guards/dashboard.guard';
import { StudentsComponent } from './pages/dashboard-inst/students/students.component';
import { ClassesComponent } from './pages/dashboard-inst/classes/classes.component';
import { StaffManagementComponent } from './pages/dashboard-inst/staff-management/staff-management.component';
import { SchoolAttendanceComponent } from './pages/dashboard-inst/school-attendance/school-attendance.component';
import { SchoolStoreComponent } from './pages/dashboard-inst/school-store/school-store.component';
import { HomeComponent } from './pages/home/home.component';
import { partnerSubscriptionCheckGuard } from './shared/guards/partner-subscription-check.guard';
import { PricingComponent } from './shared/components/pricing/pricing.component';
import { SecureCheckoutComponent } from './shared/components/secure-checkout/secure-checkout.component';
import { PaymentStatusComponent } from './shared/components/payment-status/payment-status.component';
import { PartnerSubscriptionsComponent } from './pages/admin/partner-subscriptions/partner-subscriptions.component';
import { PricingAndOffersComponent } from './pages/dashboard/pricing-and-offers/pricing-and-offers.component';
import { ComplaintsComponent } from './pages/dashboard/complaints/complaints.component';
import { LandingComponent } from './pages/landing/landing.component';
import { SignUpComponent } from './pages/auth/sign-up/sign-up.component';
import { AddBusinessComponent } from './pages/add-business/add-business.component';
import { AccessControlComponent } from './pages/access-control/access-control.component';
import { AllFeaturesComponent } from './pages/dashboard/all-features/all-features.component';
import { ManageFeaturesComponent } from './pages/dashboard/manage-features/manage-features.component';
import { MembersComponent } from './pages/dashboard/members/members.component';
import { CommunicationComponent } from './pages/dashboard/communication/communication.component';
import { FaqComponent } from './pages/dashboard/faq/faq.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        component: DashboardComponent,
        canActivate: [roleGuard],
        data: { roles: [UserRole.ADMIN, UserRole.USER] },
      },
      {
        path: Path_Routes.SEATINGS,
        component: SeatingsComponent,
        canActivate: [roleGuard, permissionsCheckGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
          permission: UserPermissions.BMSPSEATINGS,
        },
      },
      {
        path: Path_Routes.LIBRARY_PROFILE,
        component: ProfileComponent,
        canActivate: [roleGuard, permissionsCheckGuard],
        data: {
          permission: UserPermissions.BMSPPROFILE,
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.PRINT_ORDERS,
        component: PrintOrdersComponent,
        canActivate: [roleGuard, permissionsCheckGuard],
        data: {
          permission: UserPermissions.BMSPPRINTORDERS,
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.ATTENDANCE,
        component: AttendanceComponent,
        canActivate: [roleGuard, permissionsCheckGuard],
        data: {
          permission: UserPermissions.BMSPATTENDANCE,
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.LIBRARY_PAYMENTS,
        component: LibraryPaymentsComponent,
        canActivate: [roleGuard, permissionsCheckGuard],
        data: {
          permission: UserPermissions.BMSPPAYMENTS,
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.SUBSCRIPTIONS,
        component: SubscriptionsComponent,
        canActivate: [roleGuard, permissionsCheckGuard],
        data: {
          permission: UserPermissions.BMSPSUBSCRIPTIONS,
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.ALL_NOTES,
        component: AllNotesComponent,
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.PRICINGOFFERS,
        component: PricingAndOffersComponent,
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.COMPLAINTS,
        component: ComplaintsComponent,
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.ALL_FEATURES,
        component: AllFeaturesComponent,
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.MANAGE_FEATURES,
        component: ManageFeaturesComponent,
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.MEMBERS,
        component: MembersComponent,
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.COMMUNICATION,
        component: CommunicationComponent,
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.FAQ,
        component: FaqComponent,
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        path: Path_Routes.ADMIN,
        component: AdminComponent,
        canActivate: [roleGuard],
        data: { roles: [UserRole.BMSADMIN] }, // Admin-only access
        children: [
          {
            path: '',
            // component: PaymentsComponent,
            redirectTo: Path_Routes.PAYMENTS,
            pathMatch: 'full',
          },
          {
            path: Path_Routes.PAYMENTS,
            component: PaymentsComponent,
          },
          {
            path: Path_Routes.NOTIFICATIONS,
            component: NotificationsComponent,
          },
          {
            path: Path_Routes.USERS,
            component: UsersComponent,
          },
          {
            path: Path_Routes.PARTNERS,
            component: PartnersComponent,
          },
          {
            path: Path_Routes.LIBRARY_SLOTS,
            component: LibraryDetailsComponent,
          },
          {
            path: Path_Routes.ANALYTICS,
            component: AnalyticsComponent,
          },
          {
            path: Path_Routes.COURSES,
            component: CoursesComponent,
          },
          {
            path: Path_Routes.DEVICES,
            component: DevicesComponent,
          },
          {
            path: Path_Routes.REVIEW,
            component: ReviewComponent,
          },
          {
            path: Path_Routes.PARTNER_SUBSCRIPTIONS,
            component: PartnerSubscriptionsComponent,
          },
        ],
      },
      {
        path: Path_Routes.RM,
        component: ExecutiveComponent,
        canActivate: [roleGuard],
        data: { roles: [UserRole.BMSRM] }, // RM-only access
        children: [
          // {
          //   path: '',
          //   redirectTo: Path_Routes.LIBRARY_SLOTS,
          //   pathMatch: 'full',
          // },
          {
            path: Path_Routes.LIBRARY_SLOTS,
            component: LibraryDetailsComponent,
          },
          {
            path: Path_Routes.ANALYTICS,
            component: AnalyticsComponent,
          },
        ],
      },
      {
        path: Path_Routes.SETTINGS,
        component: SettingsComponent,
      },
      {
        path: Path_Routes.INST_DASHBOARD,
        component: DashboardInstComponent,
        canActivate: [dashboardGuard],
      },
      {
        path: Path_Routes.STUDENTS,
        component: StudentsComponent,
        canActivate: [dashboardGuard],
      },
      {
        path: Path_Routes.CLASSES,
        component: ClassesComponent,
        canActivate: [dashboardGuard],
      },
      {
        path: Path_Routes.STAFF,
        component: StaffManagementComponent,
        canActivate: [dashboardGuard],
      },
      {
        path: Path_Routes.SCHOOL_ATTENDANCE,
        component: SchoolAttendanceComponent,
        canActivate: [dashboardGuard],
      },
      {
        path: Path_Routes.SCHOOL_STORE,
        component: SchoolStoreComponent,
        canActivate: [dashboardGuard],
      },
    ],
    canActivate: [authGuard, partnerSubscriptionCheckGuard], // Global auth check
  },
  {
    path: Path_Routes.LOGIN,
    component: LoginComponent,
  },
  {
    path: Path_Routes.SIGNUP,
    component: SignUpComponent,
  },
  {
    path: Path_Routes.ADD_BUSINESS,
    component: AddBusinessComponent,
    canActivate: [authGuard],
  },
  {
    path: Path_Routes.FORGOT_PASS,
    component: ForgotPasswordComponent,
  },
  {
    path: Path_Routes.ACCOUNT_SELECT,
    component: AccountSelectorComponent,
  },
  {
    path: Path_Routes.HOME_FREE,
    component: HomeComponent,
    canActivate: [authGuard],
  },
  {
    path: Path_Routes.UPGRADE,
    component: PricingComponent,
  },
  {
    path: Path_Routes.CHECKOUT + '/:plan/:cycle',
    component: SecureCheckoutComponent,
  },
  {
    path: Path_Routes.PAYMENT_STATUS,
    component: PaymentStatusComponent,
  },
  {
    path: Path_Routes.EXPLORE,
    component: LandingComponent,
  },
  {
    path: Path_Routes.ACCESS_CONTROL,
    component: AccessControlComponent,
  },
  {
    path: '**', // Wildcard route should go at the end
    redirectTo: '',
  },
];
