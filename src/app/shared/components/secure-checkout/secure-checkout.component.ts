import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RazorpayService } from '../../services/razorpay.service';
import { LocalstorageService } from '../../services/localstorage.service';
import { LSCONST } from '../../constants/localstorage.constant';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-secure-checkout',
  imports: [RouterModule, CommonModule, ToastModule, FormsModule], // Added FormsModule for template-driven forms
  providers: [CurrencyPipe, MessageService],
  templateUrl: './secure-checkout.component.html',
  styleUrl: './secure-checkout.component.scss',
})
export class SecureCheckoutComponent implements OnInit {
  planName: string = 'Standard Plan';
  billingCycle: string = 'annual';
  pricePerMonth: number = 999;
  totalPrice: number = 120;
  subtotal: number = 150;
  discount: number = 30;
  pricing: any = null;
  user: any = {};
  account: any = {};
  paymentLoading: boolean = false;

  billingDetails: any = {
    name: '',
    email: '',
    company: '',
    address: '',
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private razorpayService: RazorpayService,
    private localstorageService: LocalstorageService,
    private messageService: MessageService,
  ) {
    this.user = this.localstorageService.getItem(LSCONST.USER_DATA);
    this.account = this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT);
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      if (params['plan']) {
        this.planName = params['plan'];
      }
      if (params['cycle']) {
        this.billingCycle = params['cycle'];
      }

      // Securely resolve price based on plan and cycle
      this.fetchPricingAndCalculate();
    });

    // Pre-fill user details if available
    if (this.user) {
      this.billingDetails.name = this.user.name || '';
      this.billingDetails.email = this.user.email || '';
      this.billingDetails.company = this.account?.name || '';
    }
  }

  private fetchPricingAndCalculate() {
    this.razorpayService.getPricing().subscribe({
      next: (data) => {
        this.pricing = data;
        this.resolvePrice();
        this.calculateTotal();
      },
      error: (err) => {
        console.error('Error fetching pricing:', err);
        // Fallback to hardcoded logic if needed or show error
        this.resolvePrice();
        this.calculateTotal();
      },
    });
  }

  private resolvePrice() {
    if (this.pricing && this.pricing[this.planName]) {
      const planData = this.pricing[this.planName]['1y']; // Default to annual for resolvePrice?
      if (planData) {
        this.pricePerMonth = planData.monthlyPrice;
        return;
      }
    }

    // Fallback/Legacy logic
    if (this.planName === 'ExclusiveAnnual' && this.billingCycle === 'Annual') {
      this.pricePerMonth = 166.667; // Total ~2000
    } else if (this.planName === 'Standard Plan') {
      this.pricePerMonth = 999;
    }
  }

  calculateTotal() {
    const cycleMap: any = {
      quarterly: '3m',
      sixMonths: '6m',
      annual: '1y',
    };
    const cycle = cycleMap[this.billingCycle] || '1y';

    if (this.pricing) {
      const planPrices = this.pricing[this.planName] || this.pricing['PRO'];
      if (planPrices && planPrices[cycle]) {
        const data = planPrices[cycle];
        this.totalPrice = data.totalPrice;
        this.subtotal = data.subtotal;
        this.discount = data.discount;
        this.pricePerMonth = data.monthlyPrice;
        return;
      }
    }

    // Fallback hardcoded logic
    let discountPercent = 0.65064; // Annual default
    this.totalPrice = 4188;
    this.subtotal = 11988;
    this.discount = 7800;
    if (this.billingCycle === 'quarterly') {
      discountPercent = 0.5005;
      this.totalPrice = 1497;
      this.subtotal = 2997;
      this.discount = 1500;
    } else if (this.billingCycle === 'sixMonths') {
      discountPercent = 0.57058;
      this.totalPrice = 2574;
      this.subtotal = 5994;
      this.discount = 3420;
    }

    this.subtotal = Math.round(this.totalPrice / (1 - discountPercent));
    this.discount = this.subtotal - this.totalPrice;
  }

  async makePayment() {
    this.paymentLoading = true;
    try {
      const orderData = {
        partnerId: this.account?.accountId,
        partnerName: this.user?.name,
        partnerEmail: this.user?.email,
        partnerPhone: this.user?.phone,
        placeId: this.account?.entityId,
        placeName: this.account?.name,
        placeType: this.account?.type,
        planName: this.planName,
        billingCycle: this.getbillingFormat(),
        billingDetails: this.billingDetails,
      };

      this.razorpayService.createOrder(orderData).subscribe({
        next: async (order) => {
          const options = {
            key: order.key_id,
            amount: order.amount,
            currency: order.currency,
            name: 'BMS Partner Portal',
            description: `Subscription: ${this.planName} (${this.billingCycle})`,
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

            // Verify payment
            this.razorpayService
              .verifyPayment({
                ...response,
                type: 'new_subscription', // Changed context slightly from renewal
                planName: this.planName,
                billingCycle: this.billingCycle,
              })
              .subscribe({
                next: (res) => {
                  this.paymentLoading = false;
                  // Redirect to payment status on success
                  this.router.navigate(['/payment-status'], {
                    state: {
                      success: true,
                      orderId: order.id,
                      plan: this.planName,
                      amount: this.totalPrice,
                    },
                  });
                },
                error: (err) => {
                  this.paymentLoading = false;
                  // Redirect to payment status on failure (verification failed)
                  this.router.navigate(['/payment-status'], {
                    state: {
                      success: false,
                      message: 'Payment verification failed.',
                      orderId: order.id,
                      plan: this.planName,
                      amount: this.totalPrice,
                    },
                  });
                },
              });
          } catch (err) {
            this.paymentLoading = false;
            // Redirect if not dismissed
            if ((err as any).status !== 'dismissed') {
              this.router.navigate(['/payment-status'], {
                state: {
                  success: false,
                  message: 'Payment failed or was cancelled.',
                  orderId: order.id,
                  plan: this.planName,
                  amount: this.totalPrice,
                },
              });
            }
          }
        },
        error: (err) => {
          this.paymentLoading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to initiate payment. Please try again.',
          });
        },
      });
    } catch (error) {
      this.paymentLoading = false;
      console.error('Payment error:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'An unexpected error occurred.',
      });
    }
  }

  private getbillingFormat() {
    const format: any = {
      annual: '1y',
      quarterly: '3m',
      sixMonths: '6m',
    };
    return format[this.billingCycle];
  }
}
