import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing',
  imports: [RouterModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent {
  darkMode = false;

  features = [
    {
      title: 'Seating Management',
      desc: 'Optimize space utilization with smart seat booking and real-time availability tracking.',
      icon: 'chair',
    },
    {
      title: 'QR/NFC Attendance',
      desc: 'Touchless, instant attendance tracking using secure QR codes and NFC cards.',
      icon: 'qr_code_scanner',
    },
    {
      title: 'Subscription Management',
      desc: 'Automate membership renewals, plans, and invoices effortlessly.',
      icon: 'loyalty',
    },
    {
      title: 'Payments & Dashboard',
      desc: 'Comprehensive financial tracking with integrated payment gateways and reports.',
      icon: 'payments',
    },
    {
      title: 'Device Management',
      desc: 'Monitor and control access devices remotely with anti-passback security.',
      icon: 'router',
    },
    {
      title: 'Custom Offers',
      desc: 'Create and manage discounts, promo codes, and special offers for members.',
      icon: 'local_offer',
    },
    {
      title: 'Multi-Library Support',
      desc: 'Manage multiple branches or locations from a single centralized dashboard.',
      icon: 'domain',
    },
    {
      title: 'Advanced Dashboard',
      desc: 'Visual analytics and insights to make data-driven business decisions.',
      icon: 'monitoring',
    },
    {
      title: 'Profile Management',
      desc: 'Customizable business profiles for gyms, libraries, and institutes.',
      icon: 'business',
    },
  ];

  testimonials = [
    {
      name: 'Deepak',
      role: 'Owner, Encourage Library',
      image: '/images/avatar1.png',
      quote:
        'BMS Partner transformed how we manage our reading rooms. Easier to manage multiple libraries.',
    },
    {
      name: 'Rohit Rajain',
      role: 'Owner, Meridian Library',
      image: '/images/avatar2.png',
      quote:
        'The automated billing and access control is a game changer. I can focus on services instead of chasing payments.',
    },
    {
      name: 'Vijay Bhardwaj',
      role: 'Owner, Library & Gym',
      image: '/images/avatar3.png',
      quote:
        'Security and attendance were our biggest headaches. Now, with the NFC cards, everything is seamless and tracked.',
    },
  ];

  faqs = [
    {
      question: 'Do I need special hardware?',
      answer:
        'Not necessarily. You can start with just the software. However, for automated access control, we recommend our compatible QR/NFC devices.',
      open: false,
    },
    {
      question: 'Can I manage multiple locations?',
      answer:
        'Absolutely! BMS Partner is designed for scale. You can manage unlimited branches from a single "Super Admin" dashboard.',
      open: false,
    },
    {
      question: 'Is there a free trial?',
      answer:
        'Yes, we offer a 7-day full-feature free trial. No credit card required to get started.',
      open: false,
    },
    {
      question: 'How does the billing work?',
      answer:
        'We integrate with major payment gateways. You can set up recurring subscriptions, one-time fees, and even automate invoice sending via WhatsApp.',
      open: false,
    },
  ];

  contactForm = {
    name: '',
    email: '',
    message: '',
  };

  toggleTheme() {
    this.darkMode = !this.darkMode;
    document.documentElement.classList.toggle('dark', this.darkMode);
  }

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }
}
