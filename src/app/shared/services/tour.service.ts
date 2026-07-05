import { Injectable, signal } from '@angular/core';

export interface TourStep {
  targetId: string;
  title: string;
  content: string;
}

@Injectable({
  providedIn: 'root',
})
export class TourService {
  private steps: TourStep[] = [
    {
      targetId: 'tour-dashboard',
      title: 'Dashboard',
      content: 'Overview of your key metrics and recent activities.',
    },
    {
      targetId: 'tour-payments',
      title: 'Payments',
      content: 'Manage your transactions and view payment history.',
    },
    {
      targetId: 'tour-seatings',
      title: 'Seatings',
      content: 'Configure and monitor layout and seating arrangements.',
    },
    {
      targetId: 'tour-subscriptions',
      title: 'Subscriptions',
      content: 'Manage user plans and subscription cycles.',
    },
    {
      targetId: 'tour-pricing',
      title: 'Pricing & Offers',
      content: 'Set up your service pricing and special promotions.',
    },
    {
      targetId: 'tour-attendance',
      title: 'Attendance',
      content: 'Track user check-ins and check-outs via QR codes.',
    },
    {
      targetId: 'tour-settings',
      title: 'Settings',
      content: 'Configure your profile and application preferences.',
    },
  ];

  private currentStepIndex = signal<number | null>(null);
  private isTourActive = signal<boolean>(false);

  // Flags for trial activation modal flow
  isFromAddBusiness = signal<boolean>(false);
  showTrialActivationModal = signal<boolean>(false);

  steps$ = signal<TourStep[]>(this.steps);
  currentStepIndex$ = this.currentStepIndex;
  isActive$ = this.isTourActive;
  tourEnabled = false;

  startTour() {
    this.currentStepIndex.set(0);
    this.isTourActive.set(true);
  }

  nextStep() {
    const next = (this.currentStepIndex() ?? -1) + 1;
    if (next < this.steps.length) {
      this.currentStepIndex.set(next);
    } else {
      this.endTour();
    }
  }

  previousStep() {
    const prev = (this.currentStepIndex() ?? 0) - 1;
    if (prev >= 0) {
      this.currentStepIndex.set(prev);
    }
  }

  endTour() {
    this.currentStepIndex.set(null);
    this.isTourActive.set(false);

    if (this.isFromAddBusiness()) {
      this.showTrialActivationModal.set(true);
      this.isFromAddBusiness.set(false); // Reset for next time
    }
  }

  getCurrentStep(): TourStep | null {
    const index = this.currentStepIndex();
    return index !== null ? this.steps[index] : null;
  }

  isLastStep(): boolean {
    return this.currentStepIndex() === this.steps.length - 1;
  }

  isFirstStep(): boolean {
    return this.currentStepIndex() === 0;
  }
}
