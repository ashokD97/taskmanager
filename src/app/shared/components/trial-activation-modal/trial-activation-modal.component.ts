import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TourService } from '../../services/tour.service';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-trial-activation-modal',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './trial-activation-modal.component.html',
  styleUrl: './trial-activation-modal.component.scss',
})
export class TrialActivationModalComponent {
  tourService = inject(TourService);

  onClose() {
    this.tourService.showTrialActivationModal.set(false);
  }

  getStarted() {
    this.onClose();
  }
}
