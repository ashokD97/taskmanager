import { Component, Input, Output, EventEmitter } from '@angular/core';
import { trigger, style, animate, transition } from '@angular/animations';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-account-card',
  imports: [CommonModule],
  templateUrl: './account-card.component.html',
  styleUrls: ['./account-card.component.scss'],
  animations: [
    trigger('fadeUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate(
          '300ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' })
        ),
      ]),
    ]),
  ],
})
export class AccountCardComponent {
  @Input() name!: string;
  @Input() type!: 'SCHOOL' | 'LIBRARY';

  @Output() cardClick = new EventEmitter<void>();

  get isSchool(): boolean {
    return this.type === 'SCHOOL';
  }

  onClick() {
    this.cardClick.emit();
  }
}
