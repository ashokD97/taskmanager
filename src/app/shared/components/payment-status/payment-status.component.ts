import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-payment-status',
  imports: [CommonModule, RouterModule],
  providers: [CurrencyPipe, DatePipe],
  templateUrl: './payment-status.component.html',
  styleUrl: './payment-status.component.scss',
})
export class PaymentStatusComponent implements OnInit {
  paymentConfirmed = true;
  paymentFailed = false;
  progress = 0;

  // Transaction Details
  orderId = '';
  planName = '';
  amount = 0;
  errorMessage = '';
  transactionDate = new Date();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit() {
    // Read from router state
    const navigation = history.state;

    // Check if we have valid state data (success property should exist)
    if (navigation && typeof navigation.success !== 'undefined') {
      const success = navigation.success;

      this.orderId = navigation.orderId || 'N/A';
      this.planName = navigation.plan || 'Pro Plan';
      this.amount = Number(navigation.amount) || 0;

      if (success) {
        this.paymentConfirmed = true;
        this.paymentFailed = false;
      } else {
        this.paymentConfirmed = false;
        this.paymentFailed = false;
        this.errorMessage = navigation.message || 'Payment is being processed.';
      }
    } else {
      // Fallback: If no state is present (e.g. refresh), redirect to home or show generic message
      // For now, we'll just show the pending state with no details or redirect
      // this.router.navigate(['/']);
      this.paymentConfirmed = false;
      this.errorMessage = 'No transaction details found.';
    }

    if (!this.paymentConfirmed) {
      this.simulateProgress();
    }
  }

  simulateProgress() {
    const interval = setInterval(() => {
      if (this.progress < 90) {
        this.progress += Math.floor(Math.random() * 10) + 1;
      } else {
        clearInterval(interval);
      }
    }, 500);
  }
}
