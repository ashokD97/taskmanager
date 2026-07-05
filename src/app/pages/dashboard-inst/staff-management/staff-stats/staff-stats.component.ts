import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Staff } from '../staff.model';

@Component({
  selector: 'app-staff-stats',
  imports: [CommonModule],
  templateUrl: './staff-stats.component.html',
  styleUrls: ['./staff-stats.component.scss'],
})
export class StaffStatsComponent {
  private _staff = signal<Staff[]>([]);

  @Input({ required: true })
  set staff(value: Staff[]) {
    this._staff.set(value);
  }

  totalStaff = computed(() => this._staff().length);
  activeStaff = computed(
    () => this._staff().filter((s) => s.status === 'active').length,
  );
  onLeaveStaff = computed(
    () => this._staff().filter((s) => s.status === 'on-leave').length,
  );
  inactiveStaff = computed(
    () => this._staff().filter((s) => s.status === 'inactive').length,
  );

  stats = computed(() => [
    {
      label: 'Total Staff',
      value: this.totalStaff(),
      icon: 'users',
      color: 'blue',
    },
    {
      label: 'Active',
      value: this.activeStaff(),
      icon: 'user-check',
      color: 'green',
    },
    {
      label: 'On Leave',
      value: this.onLeaveStaff(),
      icon: 'clock',
      color: 'yellow',
    },
    {
      label: 'Inactive',
      value: this.inactiveStaff(),
      icon: 'user-x',
      color: 'gray',
    },
  ]);
}
