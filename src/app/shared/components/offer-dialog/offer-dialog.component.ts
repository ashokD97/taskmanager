import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-offer-dialog',
  imports: [CommonModule],
  templateUrl: './offer-dialog.component.html',
  styleUrl: './offer-dialog.component.scss',
})
export class OfferDialogComponent implements OnChanges, OnDestroy {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  offerVisible = false;
  private router = inject(Router);

  timeLeft = {
    hours: 0,
    minutes: 0,
    seconds: 0,
  };

  private timerSub?: Subscription;

  // Deadline: Feb 19, 2026, at 17:00:00 IST
  private readonly deadline = new Date('2026-02-19T17:00:00+05:30');

  originalPrice = 4199;
  discountedPrice = 2000;

  get discountPercentage(): number {
    return Math.round(
      ((this.originalPrice - this.discountedPrice) / this.originalPrice) * 100,
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen']) {
      if (this.isOpen) {
        this.updateTimeLeft();
        this.startTimer();
      } else {
        this.clearTimer();
      }
    }
  }

  startTimer() {
    this.clearTimer();

    this.timerSub = interval(1000).subscribe(() => {
      this.updateTimeLeft();
    });
  }

  private updateTimeLeft() {
    const now = new Date();
    const diff = this.deadline.getTime() - now.getTime();

    if (diff <= 0) {
      this.timeLeft = { hours: 0, minutes: 0, seconds: 0 };
      this.clearTimer();
      // If it moves past the deadline while open, we might want to close it automatically
      if (this.isOpen) {
        this.onClose();
      }
      return;
    }
    this.offerVisible = true;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    this.timeLeft = { hours, minutes, seconds };
  }

  clearTimer() {
    this.timerSub?.unsubscribe();
  }

  handleClaim() {
    // Navigate to checkout with route params (Secured: price is no longer in URL)
    this.router.navigate(['/checkout', 'ExclusiveAnnual', 'Annual']);
    this.close.emit();
  }

  onClose() {
    this.close.emit();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }
}
