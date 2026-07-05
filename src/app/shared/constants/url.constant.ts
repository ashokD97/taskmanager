export const URLS = {
  login: '/partner/login',
  sendOtp: '/partner/sendOtp',
  verifyOtp: '/partner/verifyOtp',
  libraryDetails: '/libraries/details',
  updateLibraryDetails: '/libraries/updateDetails',
  subscription: '/libraries/subscriptions',
  expiringSubscription: '/libraries/subscriptionsExpiring',
  paymentHistory: '/libraries/paymentHistory',
  searchUser: '/partner/search-user',
  getSlots: '/libraries/getSlots/',
  disableSubscription: '/partner/disable-subscription',
  createSubscription: '/partner/create-subscription',
  getLibraryImages: '/libraries/getLibraryImages/',
  getPrintOrders: '/libraries/printOrders/',
  getPrintSettings: '/libraries/getPrintSettings/',
  updatePrintSettings: '/libraries/updatePrintSettings',
  changePrintOrdersStatus: '/libraries/changePrintOrdersStatus',
  changeSubscriptionStartDate: '/libraries/changeSubscriptionStartDate',
  sendNotification: '/notification',
  sendBulkNotifications: '/notification/sendBulkNotifications',
  getNotificationsLogs: '/notification/getNotificationsLogs',
  getTemplates: '/notification/templates',
  addTemplate: '/notification/templates',
  editTemplate: '/notification/templates/',
  deleteTemplate: '/notification/templates/',
  getDashboardStats: '/libraries/getDashboardStats/',
  getCustomRegistrationData: '/add-ons/getCustomRegistrationData',
  getCheckInData: '/access/getCheckInData',
  getUserData: '/access/getUserData',
  getDeviceStatus: '/access/getDeviceStatus/',
  getPhoneNumber: '/partner/getPhoneNumber/',
  verifyPortalOtp: '/partner/verifyPortalOtp/',
  resetPassword: '/partner/resetPassword',
  changeSeat: '/partner/changeSeat',
  toggleStrictMode: '/access/toggleStrictMode',
  getSeatNotes: '/notes/get',
  saveSeatNote: '/notes/save',
  deleteSeatNote: '/notes/delete',
  getSubscriptionsBySeat: '/libraries/getSubscriptionsBySeat',
  getLibraryDiscounts: '/libraries/discount',
  editLibraryDiscount: '/libraries/discount-edit',
  getSeatData: '/api/library/getLibrarySeatStructure/',
  editLibraryConfig: '/libraries/config-edit',
  partnerNotificationsLogs: '/notification/partnerNotificationsLogs/',
  addPartnerNotification: '/notification/addPartnerNotification',
  updatePartnerNotificationStatus:
    '/notification/updatePartnerNotificationStatus',
  getComplaints: '/libraries/complaints/',
  updateComplaintStatus: '/libraries/update-complaint-status',
  updatePayment: '/libraries/update-payment',

  // download file path
  downloadPDF: '/api/print/downloadPDF',

  //admin routes
  getPaymentHistoryAll: '/bmsmin/payment-history',
  getPrintPaymentHistoryAll: '/bmsmin/print-payment-history',
  calculateRecipients: '/notification/calculate-recipients',

  //courses routes
  getAllCoursesTypes: '/courses/getAllCoursesTypes',
  updateCourseStatus: '/courses/updateCourseStatus',
  saveCourseDetails: '/courses/saveCourseDetails',
  getAllLibraryName: '/reviews/getAllLibraryName/',
  getLibraryReviews: '/reviews/getLibraryReviews/',
  getAllLibraryReviews: '/reviews/getAllLibraryReviews',

  //devices block routes
  getUserSessionsByIds: '/access/getUserSessionsByIds',
  updateBlockStatus: '/access/updateBlockStatus',
  razorpayCreateOrder: '/razorpay/create-order',
  razorpayPricing: '/razorpay/pricing',
  razorpayVerifyPayment: '/razorpay/verify-payment',
  renewPlatformSubscription: '/libraries/renew-platform-subscription',
  expiredUnreservedSubscriptions: '/libraries/expiredUnreservedSubscriptions',
  getSubscriptionDetails: '/libraries/subscriptionDetails',

  // trial
  activateTrial: '/razorpay/activate-trial',
  trialCheck: '/razorpay/trial-check',
  activateSubscription: '/razorpay/activate-subscription',
  changeSubscriptionStatus: '/razorpay/change-subscription-status',
};

export const ADMIN_URLS = {
  searchUsersForNotifications: '/notification/search-users',
  searchLibrariesForNotifications: '/notification/search-libraries',
  getLibraryDetails: '/bmsmin/library-details',
  getSeatPrices: '/seat-price/getPrices/',
  setSeatPrices: '/seat-price/setPrices',
  removeSeatSlot: '/seat-price/remove-seat-slot',
  addSlot: '/bmsmin/add-slot',
  editSlot: '/bmsmin/edit-slot',
  enableSlot: '/bmsmin/enable-slot',
  disableSlot: '/bmsmin/disable-slot',
  settlement: '/bmsmin/settlement',

  saveLibraryCharges: '/library-charges/',
  getLibraryCharges: '/library-charges/',

  getDevices: '/devices/getDevices',
  addDevice: '/devices/addDevice',

  getPartners: '/bmsmin/partners',
  partnerPermissions: '/bmsmin/partner-permissions',
  addPartner: '/bmsmin/add-partner',
  disablePartner: '/bmsmin/disablePartner',
  enablePartner: '/bmsmin/enablePartner',

  getPartnerSubscriptions: '/bmsmin/partner-subscriptions',

  addBusiness: '/partner/add-business',

  generatePartnerToken: '/partner/generatePartnerToken',
  loginAsPartner: '/partner/loginAsPartner',
};

export const PRINT_FILE_URL = 'https://mywebsite.app';

export const SCHOOL_URLS = {
  // Staff management
  listStaff: '/school/staff/school/',
  getStaff: '/school/staff/',
  createStaff: '/school/staff',
  updateStaff: '/school/staff/',
  deleteStaff: '/school/staff/',

  // Classes management
  listClasses: '/school/classes/school/',
  createClass: '/school/classes',
  updateClass: '/school/classes/',
  deleteClass: '/school/classes/',

  // Sections management
  listSections: '/school/sections/class/',
  createSection: '/school/sections',
  updateSection: '/school/sections/',
  deleteSection: '/school/sections/',

  // Students management
  listStudents: '/school/students/school/',
  createStudent: '/school/students',
  enrollStudent: '/school/students/enroll',
  markAttendance: '/school/attendance/mark',
  getAttendanceBySection: '/school/attendance/section/',
  getAttendanceInsights: '/school/attendance/insights/',
  getStaffAttendance: '/school/attendance/staff/',
};
