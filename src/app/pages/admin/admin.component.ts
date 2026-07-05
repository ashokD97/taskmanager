import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin',
  imports: [RouterModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent {
  items: MenuItem[] | undefined;

  constructor(private router: Router) {}

  ngOnInit() {
    this.items = [
      {
        items: [
          {
            label: 'Payments',
            icon: 'pi pi-wallet',
            route: '/bmsmin/payments',
          },
          {
            label: 'Notifications',
            icon: 'pi pi-bell',
            route: '/bmsmin/notifications',
          },
          {
            label: 'Users',
            icon: 'pi pi-users',
            route: '/bmsmin/users',
          },
          {
            label: 'Library Details',
            icon: 'pi pi-building-columns',
            route: '/bmsmin/library-slots',
          },
          {
            label: 'Analytics',
            icon: 'pi pi-chart-line',
            route: '/bmsmin/analytics',
          },
          {
            label: 'Course Management',
            icon: 'pi pi-book',
            route: '/bmsmin/courses',
          },
          {
            label: 'Devices Management',
            icon: 'pi pi-tablet',
            route: '/bmsmin/devices',
          },
          {
            label: 'Review Management',
            icon: 'pi pi-star',
            route: '/bmsmin/review',
          },
        ],
      },
    ];
  }
}
