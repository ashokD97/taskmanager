import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Path_Routes } from '../../../shared/constants/routes.constant';

interface Feature {
  label: string;
  icon: string;
  description: string;
  route: string;
  color: string;
  bg: string;
  gridClass: string;
  tag?: string;
  category: string;
}

@Component({
  selector: 'app-all-features',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './all-features.component.html',
  styleUrl: './all-features.component.scss',
})
export class AllFeaturesComponent implements OnInit {
  readonly routes = Path_Routes;

  categories = [
    'Operations & Management',
    'Finance & Revenue',
    'Security & Access',
    'Marketing & Engagement',
  ];
  groupedFeatures: { [key: string]: Feature[] } = {};

  features: Feature[] = [
    // Operations & Management
    {
      label: 'Seat Management',
      icon: 'pi pi-table',
      description:
        'Manage unlimited seats and streamline student entries with ease.',
      route: `/${Path_Routes.SEATINGS}`,
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Operations & Management',
    },
    {
      label: 'Shift Management',
      icon: 'pi pi-calendar',
      description: 'Morning, Afternoon, Full Day, Weekend, or Per-day slots.',
      route: `/${Path_Routes.PRICINGOFFERS}`,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Operations & Management',
    },
    {
      label: '3D Seat Layout',
      icon: 'pi pi-map',
      description: 'Interactive 3D visualization of your library layout.',
      route: `/${Path_Routes.SEATINGS}`,
      color: '#8b5cf6',
      bg: 'rgba(139, 92, 246, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Operations & Management',
    },
    {
      label: 'One-Click Change',
      icon: 'pi pi-check-circle',
      description: 'Instantly reassign seats through the admin portal.',
      route: `/${Path_Routes.SEATINGS}`,
      color: '#06b6d4',
      bg: 'rgba(6, 182, 212, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Operations & Management',
    },
    {
      label: 'Seat-Based Notes',
      icon: 'pi pi-file-edit',
      description: 'Attach important info directly to individual seats.',
      route: `/${Path_Routes.ALL_NOTES}`,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Operations & Management',
    },
    {
      label: 'Multi-Business',
      icon: 'pi pi-copy',
      description: 'Manage multiple branches from a unified portal.',
      route: '/',
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Operations & Management',
    },
    {
      label: 'Live Attendance',
      icon: 'pi pi-qrcode',
      description: 'Track student entries and exits in real-time.',
      route: `/${Path_Routes.ATTENDANCE}`,
      color: '#14b8a6',
      bg: 'rgba(20, 184, 166, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Operations & Management',
    },
    {
      label: 'Profile Mgmt',
      icon: 'pi pi-user',
      description: 'Manage photos, amenities, and location details.',
      route: `/${Path_Routes.LIBRARY_PROFILE}`,
      color: '#6b7280',
      bg: 'rgba(107, 114, 128, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Operations & Management',
    },

    // Finance & Revenue
    {
      label: 'Revenue Graph',
      icon: 'pi pi-chart-line',
      description: 'Visualize financial health with detailed charts.',
      route: `/${Path_Routes.LIBRARY_PAYMENTS}`,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Finance & Revenue',
    },
    {
      label: 'Payment Alerts',
      icon: 'pi pi-bell',
      description: 'Track upcoming expirations in 3 to 7 days.',
      route: `/${Path_Routes.SUBSCRIPTIONS}`,
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Finance & Revenue',
    },
    {
      label: 'Renewal Tracking',
      icon: 'pi pi-history',
      description: 'Monitor expired and non-renewed subscriptions.',
      route: `/${Path_Routes.SUBSCRIPTIONS}`,
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Finance & Revenue',
    },
    {
      label: 'Per-Seat Pricing',
      icon: 'pi pi-money-bill',
      description: 'Create specific pricing for individual seats.',
      route: `/${Path_Routes.PRICINGOFFERS}`,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Finance & Revenue',
    },
    {
      label: 'Run Discounts',
      icon: 'pi pi-percentage',
      description: 'Run limited-time discounts and promotions.',
      route: `/${Path_Routes.PRICINGOFFERS}`,
      color: '#8b5cf6',
      bg: 'rgba(139, 92, 246, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Finance & Revenue',
    },
    {
      label: 'Custom Coupons',
      icon: 'pi pi-ticket',
      description: 'Generate codes for specific students or events.',
      route: `/${Path_Routes.PRICINGOFFERS}`,
      color: '#14b8a6',
      bg: 'rgba(20, 184, 166, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Finance & Revenue',
    },
    {
      label: 'Fee Collection',
      icon: 'pi pi-wallet',
      description: 'Manage registration and locker fees easily.',
      route: `/${Path_Routes.PRICINGOFFERS}`,
      color: '#06b6d4',
      bg: 'rgba(6, 182, 212, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Finance & Revenue',
    },
    {
      label: 'Online Booking',
      icon: 'pi pi-globe',
      description: 'Enable online seat booking and payments.',
      route: `/${Path_Routes.MANAGE_FEATURES}`,
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Finance & Revenue',
    },

    // Security & Access
    {
      label: 'Role Access',
      icon: 'pi pi-lock',
      description: 'Assign access levels for admin and staff.',
      route: `/${Path_Routes.SETTINGS}`,
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Security & Access',
    },
    {
      label: 'Expired Block',
      icon: 'pi pi-ban',
      description: 'Automatically block students with expired plans.',
      route: `/${Path_Routes.ATTENDANCE}`,
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Security & Access',
    },
    {
      label: 'Gate Integration',
      icon: 'pi pi-barcode',
      description: 'Secure QR-based entry control systems.',
      route: '/',
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Security & Access',
    },
    {
      label: 'Shift Access',
      icon: 'pi pi-clock',
      description: 'Block entries outside specific shift times.',
      route: `/${Path_Routes.MANAGE_FEATURES}`,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Security & Access',
    },
    {
      label: 'Cloud Security',
      icon: 'pi pi-cloud',
      description: 'Encrypted data hosted securely on the cloud.',
      route: '/',
      color: '#06b6d4',
      bg: 'rgba(6, 182, 212, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Security & Access',
    },
    {
      label: 'Unlimited Data',
      icon: 'pi pi-database',
      description: 'Permanent archive for all old student records.',
      route: '/',
      color: '#6b7280',
      bg: 'rgba(107, 114, 128, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Security & Access',
    },

    // Marketing & Engagement
    {
      label: 'Fee SMS',
      icon: 'pi pi-send',
      description: 'Automated fee due reminders via SMS.',
      route: '/',
      color: '#14b8a6',
      bg: 'rgba(20, 184, 166, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Marketing & Engagement',
    },
    {
      label: 'Mobile Changes',
      icon: 'pi pi-mobile',
      description: 'Students can change seats via mobile app.',
      route: '/',
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Marketing & Engagement',
    },
    {
      label: 'Printer Setup',
      icon: 'pi pi-print',
      description: 'Manage prints for students and payments.',
      route: `/${Path_Routes.PRINT_ORDERS}`,
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Marketing & Engagement',
    },
    {
      label: 'Rating & Reviews',
      icon: 'pi pi-star',
      description: 'Monitor and manage student feedback.',
      route: `/${Path_Routes.LIBRARY_PROFILE}`,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Marketing & Engagement',
    },
    {
      label: 'Promo Hub',
      icon: 'pi pi-megaphone',
      description: 'Promote library on website and mobile app.',
      route: '/',
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Marketing & Engagement',
    },
    {
      label: 'Lead Chat',
      icon: 'pi pi-comments',
      description: 'Capture leads with direct chat with owner.',
      route: `/${Path_Routes.MANAGE_FEATURES}`,
      color: '#8b5cf6',
      bg: 'rgba(139, 92, 246, 0.1)',
      gridClass: 'col-6 md:col-4 lg:col-2',
      category: 'Marketing & Engagement',
    },
  ];

  ngOnInit() {
    this.groupFeatures();
  }

  private groupFeatures() {
    this.categories.forEach((cat) => {
      this.groupedFeatures[cat] = this.features.filter(
        (f) => f.category === cat,
      );
    });
  }
}
