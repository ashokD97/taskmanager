import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { Staff } from '../staff.model';

@Component({
  selector: 'app-staff-card',
  imports: [CommonModule],
  templateUrl: './staff-card.component.html',
  styleUrls: ['./staff-card.component.scss'],
})
export class StaffCardComponent {
  @Input({ required: true }) staff: any = {};

  @Output() edit = new EventEmitter<any>();
  @Output() delete = new EventEmitter<number>();

  menuOpen = false;

  roleColors: Record<string, string> = {
    Teacher: 'blue',
    Administrator: 'purple',
    'Support Staff': 'green',
    Librarian: 'orange',
    Counselor: 'pink',
  };

  statusColors: Record<string, string> = {
    active: 'green',
    'on-leave': 'yellow',
    inactive: 'gray',
  };

  get initials(): string {
    return this.staff.name
      .split(' ')
      .map((n: any) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }
}
