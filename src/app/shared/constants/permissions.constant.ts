export enum UserPermissions {
  BMSP = 'BMSP',
  BMSPPAYMENTS = 'BMSPPAYMENTS',
  BMSPSEATINGS = 'BMSPSEATINGS',
  BMSPPRINTORDERS = 'BMSPPRINTORDERS',
  BMSPATTENDANCE = 'BMSPATTENDANCE',
  BMSPPROFILE = 'BMSPPROFILE',
  BMSPOFFERS = 'BMSPOFFERS',
  BMSPSUBSCRIPTIONS = 'BMSPSUBSCRIPTIONS',
  BMSPDEVICEMGMT = 'BMSPDEVICEMGMT',
}

export const AllPermissions = [
  {
    categoryCode: 'BMSP',
    icon: 'pi pi-objects-column',
    name: 'Dashboard',
    description: 'Overview of key business metrics and partner performance.',
  },
  {
    categoryCode: 'BMSPPAYMENTS',
    icon: 'pi pi-indian-rupee',
    name: 'Payments',
    description:
      'View and manage all partner payments and transaction details.',
  },
  {
    categoryCode: 'BMSPSEATINGS',
    icon: 'pi pi-shop',
    name: 'Seatings',
    description: 'Manage seating subscriptions, availability, and allocations.',
  },
  {
    categoryCode: 'BMSPPRINTORDERS',
    icon: 'pi pi-print',
    name: 'Print Orders',
    description: 'Access and print customer orders directly from the portal.',
  },
  {
    categoryCode: 'BMSPATTENDANCE',
    icon: 'pi pi-qrcode',
    name: 'Attendance',
    description:
      'Track and manage customer attendance using QR or NFC scanning.',
  },
  {
    categoryCode: 'BMSPPROFILE',
    icon: 'pi pi-user',
    name: 'Profile',
    description: 'View and update your partner profile and account settings.',
  },
  {
    categoryCode: 'BMSPOFFERS',
    icon: 'pi pi-percentage',
    name: 'Offers & Discounts',
    description: 'Create and manage promotional offers and discount campaigns.',
  },
  {
    categoryCode: 'BMSPSUBSCRIPTIONS',
    icon: 'pi pi-calendar-clock',
    name: 'Subscriptions',
    description: 'Manage active and inactive subscriptions.',
  },
  {
    categoryCode: 'BMSPDEVICEMGMT',
    icon: 'pi pi-mobile',
    name: 'Device Management',
    description: 'Manage and block devices for active subscriptions.',
  },
];
