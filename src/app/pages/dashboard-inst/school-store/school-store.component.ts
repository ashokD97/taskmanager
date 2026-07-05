import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-school-store',
  imports: [CommonModule, FormsModule],
  templateUrl: './school-store.component.html',
  styleUrl: './school-store.component.scss',
})
export class SchoolStoreComponent {
  email = '';

  benefits = [
    {
      role: 'SCHOOLS',
      title: 'Effortless Management',
      desc: 'Create and update supply lists instantly.',
      icon: '🏫',
      bg: 'blue',
    },
    {
      role: 'PARENTS',
      title: 'One-Click Shopping',
      desc: 'Everything delivered in one bundle.',
      icon: '🛒',
      bg: 'green',
    },
    {
      role: 'STUDENTS',
      title: 'Ready for Success',
      desc: 'Right tools from day one.',
      icon: '📘',
      bg: 'purple',
    },
  ];

  steps = [
    'Schools upload verified supply lists',
    'Parents select grade & class',
    'Items bundled & delivered',
    'Automatic restocking',
  ];

  upcomingFeatures = [
    {
      title: 'Bulk Ordering',
      desc: 'Simplify institutional procurement with one-tap batch ordering.',
      icon: '📦',
    },
    {
      title: 'AI Supply Predictor',
      desc: 'Smart restocking based on classroom usage patterns.',
      icon: '🧠',
    },
    {
      title: 'Parent Portal Integration',
      desc: 'Seamlessly link supply lists to student profiles.',
      icon: '🔗',
    },
    {
      title: 'Green Logistics',
      desc: 'Eco-friendly packaging and carbon-neutral delivery options.',
      icon: '🌿',
    },
  ];

  activeFeature = 0;

  handleSubmit() {
    alert(`Thanks! We'll notify ${this.email}`);
    this.email = '';
  }
}
