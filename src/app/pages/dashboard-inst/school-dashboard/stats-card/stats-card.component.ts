import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type StatsColor = 'blue' | 'green' | 'orange' | 'purple' | 'red';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stats-card.component.html',
  styleUrls: ['./stats-card.component.scss'],
})
export class StatsCardComponent {
  @Input() title!: string;
  @Input() value!: string | number;
  @Input() subtitle?: string;
  @Input() icon!: string; // e.g. 'users', 'user-check'
  @Input() color!: StatsColor;
  @Input() loading: boolean = false;
  @Input() trend?: {
    value: number;
    isPositive: boolean;
  };

  colorMap: Record<StatsColor, any> = {
    blue: {
      bg: 'bg-blue',
      icon: 'icon-blue',
      text: 'text-blue',
    },
    green: {
      bg: 'bg-green',
      icon: 'icon-green',
      text: 'text-green',
    },
    orange: {
      bg: 'bg-orange',
      icon: 'icon-orange',
      text: 'text-orange',
    },
    purple: {
      bg: 'bg-purple',
      icon: 'icon-purple',
      text: 'text-purple',
    },
    red: {
      bg: 'bg-red',
      icon: 'icon-red',
      text: 'text-red',
    },
  };

  get colors() {
    return this.colorMap[this.color];
  }
}
