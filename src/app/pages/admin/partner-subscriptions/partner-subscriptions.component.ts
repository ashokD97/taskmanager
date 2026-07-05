import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../shared/services/admin.service';
import { DatePipe } from '@angular/common';

interface PaymentData {
  id: number;
  created_at: '2026-02-09T13:16:20.000Z';
  updated_at: '2026-02-10T06:29:09.000Z';
  published: number;
  partner_id: number;
  order_id: string;
  plan_id: number;
  plan_name: string;
  subscription_start_date: '2026-02-08T18:30:00.000Z';
  subscription_end_date: '2027-02-08T18:30:00.000Z';
  place_id: number;
  status: number;
  place_name: string;
  place_type: String;
  payment_amount: string;
  payment_status: string;
}

import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';
import { FormsModule } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';

import { AutoCompleteModule } from 'primeng/autocomplete';
import { FloatLabelModule } from 'primeng/floatlabel';
import { NotificationsService } from '../../../shared/services/notifications.service';

import { SelectModule } from 'primeng/select';
import { RazorpayService } from '../../../shared/services/razorpay.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';

@Component({
  selector: 'app-partner-subscriptions',
  imports: [
    CommonModule,
    TableModule,
    CardModule,
    ButtonModule,
    TagModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    DialogModule,
    CalendarModule,
    FormsModule,
    TooltipModule,
    AutoCompleteModule,
    FloatLabelModule,
    SelectModule,
  ],
  templateUrl: './partner-subscriptions.component.html',
  styleUrl: './partner-subscriptions.component.scss',
})
export class PartnerSubscriptionsComponent implements OnInit {
  subscriptions: PaymentData[] = [];
  totalRevenue: number = 0;
  activeSubscriptions: number = 0;
  totalSubscriptions: number = 0;

  // Modal State
  displayEditModal: boolean = false;
  selectedSubscription: PaymentData | null = null;
  startDate: Date | null = null;
  endDate: Date | null = null;

  // Add Modal State
  displayAddModal: boolean = false;
  libraries: any[] = [];
  selectedLibrary: any = null;
  newPlanName: any = null;
  newAmount: string = '';
  newStartDate: Date | null = null;
  newEndDate: Date | null = null;
  placeType: string = '';

  planOptions: any[] = [
    { label: 'TRIAL', value: 0 },
    { label: 'PRO', value: 1 },
    { label: 'EXTEND', value: 2 },
  ];
  user: any = {};
  account: any = {};

  constructor(
    private adminService: AdminService,
    private notificationsService: NotificationsService,
    private razorpayService: RazorpayService,
    private localstorageService: LocalstorageService,
  ) {
    this.user = this.localstorageService.getItem(LSCONST.USER_DATA);
    this.account = this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT);
  }

  ngOnInit(): void {
    this.getPartnerSubscriptions();
  }

  private getPartnerSubscriptions() {
    this.adminService.getPartnerSubscriptions().subscribe((res: any) => {
      this.subscriptions = res;
      this.calculateInsights();
    });
  }

  private calculateInsights() {
    this.totalSubscriptions = this.subscriptions.length;
    this.activeSubscriptions = this.subscriptions.filter(
      (sub) => sub.status === 1,
    ).length;
    this.totalRevenue = this.subscriptions
      .filter((sub) => sub.published === 1 && sub.payment_status == 'SUCCESS')
      .reduce((acc, sub) => {
        return acc + (parseFloat(sub.payment_amount) || 0);
      }, 0);
  }

  editSubscription(subscription: PaymentData) {
    this.selectedSubscription = { ...subscription };
    this.startDate = new Date(subscription.subscription_start_date);
    this.endDate = new Date(subscription.subscription_end_date);
    this.displayEditModal = true;
  }

  toggleStatus(subscription: PaymentData) {
    // Toggle status locally for UI feedback

    const payload = {
      subscriptionId: subscription.id,
      status: subscription.status === 1 ? 0 : 1,
    };
    subscription.status = subscription.status === 1 ? 0 : 1;
    this.razorpayService.changeSubscriptionStatus(payload).subscribe((res) => {
      this.calculateInsights();
      console.log('Toggled status for:', subscription);
      // TODO: Call service to update backend
    });
  }

  saveDates() {
    if (this.selectedSubscription && this.startDate && this.endDate) {
      const index = this.subscriptions.findIndex(
        (sub) => sub.id === this.selectedSubscription?.id,
      );
      if (index !== -1) {
        // Update locally
        this.subscriptions[index].subscription_start_date =
          this.startDate.toISOString() as any;
        this.subscriptions[index].subscription_end_date =
          this.endDate.toISOString() as any;

        console.log('Saved new dates:', this.subscriptions[index]);
        // TODO: Call service to update backend
        this.displayEditModal = false;
        this.selectedSubscription = null;
      }
    }
  }

  openAddModal() {
    this.displayAddModal = true;
    this.selectedLibrary = null;
    this.newPlanName = '';
    this.newAmount = '';
    this.newStartDate = null;
    this.newEndDate = null;
  }

  searchLibraries(event: any) {
    this.notificationsService
      .searchLibraries(event.query, true)
      .subscribe((res: any) => {
        this.libraries = res;
      });
  }

  addSubscription() {
    if (
      this.selectedLibrary &&
      this.newPlanName !== null &&
      this.newAmount &&
      this.newStartDate &&
      this.newEndDate
    ) {
      const selectedPlan = this.planOptions.find(
        (opt) => opt.value === this.newPlanName,
      );

      const payload = {
        partner_id: this.account?.accountId,
        place_name: this.selectedLibrary.title,
        place_id: this.selectedLibrary.id,
        plan_name: selectedPlan ? selectedPlan.label : '',
        payment_amount: this.newAmount,
        subscription_start_date: this.newStartDate.toISOString(),
        subscription_end_date: this.newEndDate.toISOString(),
        placeType: this.placeType,
        partnerName: this.user?.name,
        partnerEmail: this.user?.email,
        partnerPhone: this.user?.phone,
        plan_id: selectedPlan ? selectedPlan.value : '',
      };
      this.razorpayService.activateSubscription(payload).subscribe((res) => {
        // this.subscriptions.unshift(res);
        // this.calculateInsights();
        console.log('Added new subscription:', res);
        // TODO: Call service to save to backend
        this.displayAddModal = false;
      });
    }
  }

  viewDetails(subscription: PaymentData) {
    console.log('View details for subscription:', subscription);
    // TODO: Implement actual view logic (e.g., navigate to details page or open modal)
  }
}
