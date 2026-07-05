import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-access-control',
  imports: [RouterModule],
  templateUrl: './access-control.component.html',
  styleUrl: './access-control.component.scss',
})
export class AccessControlComponent {
  features = [
    {
      title: 'QR-Based Validation',
      desc: 'Secure entry validation using dynamic QR codes generated for each user.',
      icon: 'qr_code_scanner',
    },
    {
      title: 'Real-Time Verification',
      desc: 'Instant seat booking verification at the point of access.',
      icon: 'verified_user',
    },
    {
      title: 'Auto-Expiry Access',
      desc: 'Automatic revocation of entry permissions once the booking session ends.',
      icon: 'timer_off',
    },
    {
      title: 'Remote Unlocking',
      desc: 'Admin dashboard capability to trigger locks and gates remotely.',
      icon: 'lock_open',
    },
    {
      title: 'Role-Based Permissions',
      desc: 'Granular access control levels for students, staff, and administrators.',
      icon: 'admin_panel_settings',
    },
    {
      title: 'Time-Slot Restrictions',
      desc: 'Entry permitted only during specific, pre-defined booking time slots.',
      icon: 'schedule',
    },
    {
      title: 'Live Access Logging',
      desc: 'Real-time monitoring and audit trails of all access attempts.',
      icon: 'list_alt',
    },
    {
      title: 'Unauthorized Alerts',
      desc: 'Instant notifications for any unauthorized entry attempts.',
      icon: 'notification_important',
    },
    {
      title: 'Multi-Location Sync',
      desc: 'Manage multiple physical locations from one centralized cloud dashboard.',
      icon: 'hub',
    },
    {
      title: 'mywebsite Integration',
      desc: 'Perfectly synced with the core mywebsite booking ecosystem.',
      icon: 'sync',
    },
    {
      title: 'Device Health Tracking',
      desc: 'Heartbeat monitoring and status tracking for all IoT access devices.',
      icon: 'monitor_heart',
    },
    {
      title: 'Access Analytics',
      desc: 'Deep insights into peak usage hours and entry patterns.',
      icon: 'insights',
    },
    {
      title: 'Instant Revocation',
      desc: 'Revoke access immediately for inactive or blacklisted users.',
      icon: 'person_remove',
    },
    {
      title: 'Secure API Auth',
      desc: 'Industry-standard secure API-based authentication and encryption.',
      icon: 'api',
    },
    {
      title: 'Seat Mapping Support',
      desc: 'Sophisticated support for multiple user groups and seat-specific access.',
      icon: 'grid_view',
    },
  ];

  faqs = [
    {
      question: 'How do I purchase the hardware?',
      answer:
        'You can start by picking a plan and then selecting the hardware add-on during checkout, or contact our sales team for custom requirements.',
      open: false,
    },
    {
      question: 'Is it easy to install?',
      answer:
        'Yes! Our devices are "Plug & Play". They connect to your local Wi-Fi and sync with your BMS dashboard in minutes.',
      open: false,
    },
  ];

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }

  openWhatsApp() {
    const phone = '919999999999'; // with country code, no +
    const message = `Hi, I am interested in mywebsite Access Control.`;

    const encodedMessage = encodeURIComponent(message);

    const url = `https://wa.me/${phone}?text=${encodedMessage}`;

    window.open(url, '_blank');
  }
}
