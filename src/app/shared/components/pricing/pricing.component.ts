import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterModule } from '@angular/router';
import { RazorpayService } from '../../services/razorpay.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pricing',
  imports: [RouterModule, CommonModule],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.scss',
})
export class PricingComponent implements OnInit {
  billingCycle: 'sixMonths' | 'quarterly' | 'annual' = 'annual';
  pricing: any = null;

  showContactModal = false;

  constructor(private razorpayService: RazorpayService) {}

  ngOnInit() {
    this.razorpayService.getPricing().subscribe({
      next: (data) => {
        this.pricing = data;
      },
      error: (err) => {
        console.error('Error fetching pricing:', err);
      },
    });
  }

  getContentForCycle() {
    if (!this.pricing || !this.pricing['PRO']) return null;
    const cycleMap: any = {
      quarterly: '3m',
      sixMonths: '6m',
      annual: '1y',
    };
    return this.pricing['PRO'][cycleMap[this.billingCycle]];
  }

  getPrice(): number {
    const content = this.getContentForCycle();
    return content ? content.monthlyPrice : 349;
  }

  getOriginalPrice(): number {
    const content = this.getContentForCycle();
    if (content) {
      // Assuming original price is subtotal / duration
      const durationMap: any = {
        quarterly: 3,
        sixMonths: 6,
        annual: 12,
      };
      return Math.round(content.subtotal / durationMap[this.billingCycle]);
    }
    return 999;
  }

  getDiscountPercent(): number {
    const content = this.getContentForCycle();
    return content ? content.discountPercent : 65;
  }

  openContactModal() {
    this.showContactModal = true;
  }

  closeContactModal() {
    this.showContactModal = false;
  }
}
