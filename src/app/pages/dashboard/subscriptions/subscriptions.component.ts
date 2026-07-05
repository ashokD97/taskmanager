import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LibraryService } from '../../../shared/services/library.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ChartModule } from 'primeng/chart';
import { PermissionService } from '../../../shared/services/permission.service';
import { UserPermissions } from '../../../shared/constants/permissions.constant';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { UserService } from '../../../shared/services/user.service';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { ToastModule } from 'primeng/toast';
import { DrawerModule } from 'primeng/drawer';
import { TextareaModule } from 'primeng/textarea';
import { AuthenticationService } from '../../../shared/services/authentication.service';
@Component({
  selector: 'app-subscriptions',
  imports: [
    TableModule,
    CommonModule,
    DialogModule,
    ToggleSwitchModule,
    AvatarModule,
    AvatarGroupModule,
    FormsModule,
    ButtonModule,
    DividerModule,
    TooltipModule,
    SelectButtonModule,
    ChartModule,
    AutoCompleteModule,
    RadioButtonModule,
    SelectModule,
    DatePickerModule,
    InputTextModule,
    ConfirmPopupModule,
    ToastModule,
    DrawerModule,
    TextareaModule,
  ],
  templateUrl: './subscriptions.component.html',
  styleUrl: './subscriptions.component.scss',
  providers: [MessageService, ConfirmationService],
})
export class SubscriptionsComponent implements OnInit {
  libraries: any[] = [];
  selectedLibrary: any = {};
  loading = false;
  subscriptions: any[] = [];
  allSubscriptions: any[] = [];
  devciesByUserId: any = {};
  editDevicesVisible = false;
  manageDevicesVisible = false;
  selectedUserDevices: any = {};
  selectedSubscription: any = {};
  seatOptions: number[] = [];
  totalUsers = 0;
  totalDevices = 0;
  totalExpiring = 0;
  totalExpired = 0;
  status = 'all';
  totalBlockedCount = 0;
  userSessionData: any[] = [];
  userData: any = {};
  blockedSearchText = '';
  deniedModalVisible = false;

  addSubscriptionVisible = false;
  subscriptionType: 'reserved' | 'unreserved' = 'unreserved';
  selectedSeat: number | null = null;
  searchQuery: any;
  searchStudentResult: any[] = [];
  studentName = '';
  studentPhone = '';
  studentEmail = '';
  studentEmergencyPhone = '';
  startDate: Date | undefined;
  endDate: Date | undefined;
  startHour = '';
  startMinute = '';
  startPeriod = 'AM';
  endHour = '';
  endMinute = '';
  endPeriod = 'PM';
  selectedTimeSlot: any = null;
  selectedDuration: any = null;
  durationPrices: any[] = [];
  timeSlots: any[] = [];
  feesPaid = '0';
  paymentMode = 'Online';
  isFreeSlot = false;
  selectedStudent: any = {};
  today: Date = new Date();

  renewSubscriptionVisible = false;
  selectedRenewSubscription: any = {};
  renewStartDate: Date | undefined;
  renewEndDate: Date | undefined;
  renewSelectedTimeSlot: any = null;
  renewFeesPaid = '';
  renewPaymentMode = 'Online';
  renewIsFreeSlot = false;
  selectedSeatSubscriptions: any[] = [];
  currentSelectedSeatSub: any = 0;

  editSubscriptionDrawerVisible = false;
  editingSubscription: any = {};
  editStartDate: Date | undefined;
  editEndDate: Date | undefined;
  editingSelectedTimeSlot: any = null;

  isAdmin = false;

  insightData: any;
  insightOptions: any;
  monthlyInsights: any[] = [];
  constructor(
    private messageService: MessageService,
    private localstorageService: LocalstorageService,
    private libraryService: LibraryService,
    private permissionService: PermissionService,
    private userService: UserService,
    private confirmationService: ConfirmationService,
    private authService: AuthenticationService,
  ) {
    this.isAdmin = this.authService.isAdmin;
    this.libraries = this.localstorageService.getItem(LSCONST.LIBRARIES) || [];
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) ||
      this.libraries[0] ||
      {};
    this.generateSeatOptions();
  }

  generateSeatOptions() {
    if (this.selectedLibrary && this.selectedLibrary.seats) {
      this.seatOptions = Array.from(
        { length: this.selectedLibrary.seats },
        (_, i) => i + 1,
      );
    } else {
      this.seatOptions = [];
    }
  }

  ngOnInit(): void {
    this.getSlotPrices();
    this.getSubscriptions();
  }

  getSlotPrices() {
    this.libraryService
      .getSlots(this.selectedLibrary.id)
      .subscribe((result: any) => {
        this.timeSlots = [...result.slots];
      });
  }

  getUserSessionsByIds() {
    const userIds = new Set(this.allSubscriptions.map((s) => s.customer_id));
    this.totalUsers = userIds.size;
    this.libraryService
      .getUserSessionsByIds({ userIds: [...userIds] })
      .subscribe((res) => {
        this.totalDevices = 0;
        res.data.forEach((element: any) => {
          this.devciesByUserId[element.user_id] = element;
          this.totalDevices += element.devices.length;
        });
        this.filterBlockedDevices(res.data);
      });
  }

  getSubscriptions() {
    this.libraryService
      .getSubscription(this.selectedLibrary?.id, false) // Fetch ALL subscriptions
      .subscribe((res) => {
        this.totalExpiring = 0;
        this.totalExpired = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        this.allSubscriptions = res.map((item) => {
          const endDate = this.parseDate(item.order_end_date);
          endDate.setHours(0, 0, 0, 0);

          // Calculate difference in milliseconds
          const diffMs = endDate.getTime() - today.getTime();
          // Convert to days
          const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

          const isExpired = !item.is_active;
          const isExpiring = !isExpired && diffDays >= 0 && diffDays <= 3;

          if (isExpired) this.totalExpired++;
          else if (isExpiring) this.totalExpiring++;

          this.userData[item.customer_id] = {
            name: item.customer_name,
            phone: item.customer_phone,
            initials: this.getInitials(item.customer_name),
          };

          return {
            ...item,
            isExpired,
            isExpiring,
            statusColor: isExpired
              ? 'expired'
              : isExpiring
                ? 'expiring'
                : 'active',
          };
        });

        // Sort: Active first, then Expiring, then Expired (by most recent end date)
        this.allSubscriptions.sort((a, b) => {
          if (a.isExpired !== b.isExpired) return a.isExpired ? 1 : -1;
          return (
            this.parseDate(b.order_end_date).getTime() -
            this.parseDate(a.order_end_date).getTime()
          );
        });

        this.subscriptions = this.allSubscriptions.filter(
          (s) =>
            !s.isExpired || this.status === 'expired' || this.status === 'all',
        );
        this.generateInsights();
        this.getUserSessionsByIds();
      });
  }

  generateInsights() {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const now = new Date();
    const last7Months: any[] = [];

    // Get last 7 months boundaries
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      last7Months.push({
        month: months[d.getMonth()],
        year: d.getFullYear(),
        monthIndex: d.getMonth(),
        startDate: new Date(d.getFullYear(), d.getMonth(), 1),
        endDate: new Date(d.getFullYear(), d.getMonth() + 1, 0),
        count: 0,
      });
    }

    // Count subscriptions for each month based on their duration (30/60/90 days)
    this.allSubscriptions.forEach((sub) => {
      const sDate = this.parseDate(sub.order_start_date);
      const eDate = this.parseDate(sub.order_end_date);
      sDate.setHours(0, 0, 0, 0);
      eDate.setHours(0, 0, 0, 0);

      const diffMs = eDate.getTime() - sDate.getTime();
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      // Calculate how many months this subscription should contribute to (30 days = 1, >30 = 2, 60 = 2, etc.)
      const monthsToCount = Math.floor((diffDays - 0.1) / 30) + 1;
      const subStartMonth = new Date(sDate.getFullYear(), sDate.getMonth(), 1);

      last7Months.forEach((m) => {
        const mStart = m.startDate;
        const monthDiff =
          (mStart.getFullYear() - subStartMonth.getFullYear()) * 12 +
          (mStart.getMonth() - subStartMonth.getMonth());

        if (monthDiff >= 0 && monthDiff < monthsToCount) {
          m.count++;
        }
      });
    });

    // Calculate trends and final insight cards (omitting the first helper month)
    this.monthlyInsights = last7Months.slice(1).map((m, idx) => {
      const prevCount = last7Months[idx].count;
      const currentCount = m.count;
      let percentChange = 0;
      let trendUp = true;
      let noChange = false;

      if (prevCount === 0) {
        percentChange = currentCount > 0 ? 100 : 0;
        noChange = currentCount === 0;
      } else {
        percentChange = Math.round(
          ((currentCount - prevCount) / prevCount) * 100,
        );
        trendUp = currentCount >= prevCount;
        noChange = currentCount === prevCount;
      }

      return {
        month: m.month,
        year: m.year,
        count: m.count,
        percentChange: Math.abs(percentChange),
        trendUp,
        noChange,
      };
    });
  }

  subtractOneDay(endDate: string | Date): Date {
    const d = this.parseDate(endDate);
    d.setDate(d.getDate() - 1);
    return d;
  }

  private parseDate(dateInput: any): Date {
    if (dateInput instanceof Date) return new Date(dateInput);
    if (!dateInput) return new Date();

    const dateStr = String(dateInput);
    // Handle DD/MM/YYYY
    const dmyMatch = dateStr.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (dmyMatch) {
      return new Date(+dmyMatch[3], +dmyMatch[2] - 1, +dmyMatch[1]);
    }

    const standardDate = new Date(dateStr);
    return isNaN(standardDate.getTime()) ? new Date() : standardDate;
  }

  toAmPm(timeStr: string): string {
    if (!timeStr) return '';
    const ampmRegex = /^(0?[1-9]|1[0-2]):[0-5][0-9](\s)?(AM|PM)$/i;

    // 1. If already in AM/PM format -> return as-is
    if (ampmRegex.test(timeStr.trim())) {
      return timeStr.trim().toUpperCase();
    }

    // 2. Otherwise convert HH:mm or HH:mm:ss to AM/PM
    const parts = timeStr.split(':');

    if (parts.length < 2) {
      throw new Error('Invalid time format');
    }

    let hour = parseInt(parts[0], 10);
    const minute = parts[1];

    let period = 'AM';

    if (hour >= 12) {
      period = 'PM';
    }
    if (hour > 12) {
      hour = hour - 12;
    }
    if (hour === 0) {
      hour = 12;
    }

    return `${String(hour).padStart(2, '0')}:${minute.substring(
      0,
      2,
    )} ${period}`;
  }

  getBlockedCount(user_id: any) {
    const blockedDevices = this.devciesByUserId[user_id].blockedDevices || {};
    let blockedCount = 0;
    Object.entries(blockedDevices).forEach(([k, v]: any) => {
      const id = this.selectedLibrary.id;
      if (v.includes(id.toString())) {
        blockedCount++;
      }
    });
    return blockedCount;
  }

  editUserDevices(subscription: any) {
    if (!this.canMangeDevice) {
      this.deniedModalVisible = true;
      return;
    }
    this.selectedSubscription = subscription;
    this.editDevicesVisible = true;
    this.selectedUserDevices = this.devciesByUserId[subscription.customer_id];
    this.selectedUserDevices.blockStatus = {};
    Object.entries(this.selectedUserDevices.blockedDevices).forEach(
      ([k, v]: any) => {
        this.selectedUserDevices.blockStatus[k] = v.includes(
          this.selectedLibrary?.id + '',
        );
      },
    );
  }

  unblockDevice(deviceId: any) {
    const payload = {
      user_id: this.selectedSubscription?.customer_id,
      deviceId,
      placeId: this.selectedLibrary?.id,
      blockStatus: !this.selectedUserDevices.blockStatus[deviceId],
    };
    this.libraryService.updateBlockStatus(payload).subscribe((res) => {
      this.selectedUserDevices.blockStatus[deviceId] =
        !this.selectedUserDevices.blockStatus[deviceId];
      this.devciesByUserId[
        this.selectedSubscription?.customer_id
      ].blockedDevices[deviceId] = res.data;
      if (!this.selectedUserDevices.blockStatus[deviceId]) {
        this.totalBlockedCount--;
        this.userSessionData.forEach((d) => {
          if (d.user_id == this.selectedSubscription?.customer_id) {
            d.blockedDevices = d.blockedDevices.filter(
              (d: any) => d.deviceId !== deviceId,
            );
          }
        });
      } else {
        this.totalBlockedCount++;
        this.userSessionData.forEach((d) => {
          if (d.user_id == this.selectedSubscription?.customer_id) {
            const device = this.devciesByUserId[
              this.selectedSubscription?.customer_id
            ].devices.find((d: any) => d.deviceId == deviceId);
            d.blockedDevices.push(device);
          }
        });
      }
    });
  }

  get initials() {
    const name = this.selectedSubscription.customer_name || '';
    const words = name.split(' ');
    let returnStr = '';
    words.forEach((w: any) => {
      returnStr += w[0];
    });
    return returnStr || '';
  }

  getInitials(name: string) {
    const words = name?.split(' ') || [];
    let returnStr = '';
    words.forEach((w: any) => {
      returnStr += w[0] || '';
    });
    return returnStr;
  }

  statusChange() {
    console.log(this.status);
    switch (this.status) {
      case 'all':
        this.subscriptions = this.allSubscriptions;
        break;
      case 'active':
        this.subscriptions = this.allSubscriptions.filter(
          (s) => !s.isExpiring && !s.isExpired,
        );
        break;
      case 'expiring':
        this.subscriptions = this.allSubscriptions.filter((s) => s.isExpiring);
        break;
      case 'expired':
        this.subscriptions = this.allSubscriptions.filter((s) => s.isExpired);
        break;
    }
  }

  filterBlockedDevices(res: any[]) {
    this.totalBlockedCount = 0;
    this.userSessionData = res
      .map((session) => {
        const filtered: any[] = [];
        Object.entries(session.blockedDevices || {}).forEach(
          ([deviceId, places]) => {
            if (Array.isArray(places) && places.includes('3')) {
              const blocked = session.devices.find(
                (d: any) => d.deviceId == deviceId,
              );
              if (blocked) {
                filtered.push(blocked);
              }
              this.totalBlockedCount++;
            }
          },
        );
        return {
          user_id: session.user_id,
          blockedDevices: filtered,
        };
      })
      .filter((session) => Object.keys(session.blockedDevices).length > 0);
  }

  openMangeBlockedDevices() {
    if (this.canMangeDevice) {
      this.manageDevicesVisible = true;
    } else {
      this.deniedModalVisible = true;
    }
  }

  unblockDeviceFromAll(deviceId: any, user_id: any) {
    const payload = {
      user_id,
      deviceId,
      placeId: this.selectedLibrary?.id,
      blockStatus: false,
    };
    this.libraryService.updateBlockStatus(payload).subscribe((res) => {
      this.totalBlockedCount--;
      this.userSessionData.forEach((s) => {
        if (s.user_id == user_id) {
          s.blockedDevices = s.blockedDevices.filter(
            (d: any) => d.deviceId !== deviceId,
          );
        }
      });
      const blockedByUser = this.devciesByUserId[user_id].blockedDevices;
      delete blockedByUser[deviceId];
      this.devciesByUserId[user_id].blockedDevices = blockedByUser;
    });
  }

  get canMangeDevice() {
    return this.permissionService.hasPermission(UserPermissions.BMSPDEVICEMGMT);
  }

  openAddSubscriptionModal() {
    this.addSubscriptionVisible = true;
    this.subscriptionType = 'unreserved';
    this.cancelAddSubscription();
    this.addSubscriptionVisible = true; // Set to true after reset
  }

  cancelAddSubscription() {
    this.addSubscriptionVisible = false;
    this.subscriptionType = 'unreserved';
    this.selectedSeat = null;
    this.searchQuery = '';
    this.studentName = '';
    this.studentPhone = '';
    this.studentEmail = '';
    this.studentEmergencyPhone = '';
    this.startDate = undefined;
    this.endDate = undefined;
    this.startDate = undefined;
    this.endDate = undefined;
    this.startHour = '';
    this.startMinute = '';
    this.startPeriod = 'AM';
    this.endHour = '';
    this.endMinute = '';
    this.endPeriod = 'PM';
    this.selectedTimeSlot = null;
    this.selectedDuration = null;
    this.feesPaid = '0';
    this.paymentMode = 'Online';
    this.isFreeSlot = false;
    this.selectedStudent = {};
    this.durationPrices = [];
  }

  search(event: any) {
    if (event.query && event.query.length > 2) {
      this.userService
        .searchUser(event.query, this.selectedLibrary.id)
        .subscribe((result) => {
          this.searchStudentResult = result.sort(
            (a: any, b: any) => b.customer_id > a.customer_id,
          );
        });
    } else {
      this.searchStudentResult = [];
    }
  }

  selectStudent(student: any) {
    this.selectedStudent = student;
    this.studentName = student.customer_name;
    this.studentPhone = student.customer_phone;
    this.studentEmergencyPhone = student.customer_emergency_phone;
    this.studentEmail = student.customer_email;
  }

  selectTimeSlot(slot: any) {
    this.durationPrices = [];
    this.selectedTimeSlot = slot;

    if (this.selectedTimeSlot) {
      if (
        this.selectedTimeSlot.price_week ||
        this.selectedTimeSlot.price_week_ur
      ) {
        this.durationPrices.push({
          name: 'Week - ' + this.selectedTimeSlot.price_week,
          nameUnreserved: 'Week - ' + this.selectedTimeSlot.price_week_ur,
          key: 'W',
        });
      }
      if (
        this.selectedTimeSlot.price_month ||
        this.selectedTimeSlot.price_month_ur
      ) {
        this.durationPrices.push({
          name: 'Month - ' + this.selectedTimeSlot.price_month,
          nameUnreserved: 'Month - ' + this.selectedTimeSlot.price_month_ur,
          key: 'M',
        });
      }
      if (
        this.selectedTimeSlot.price_quater ||
        this.selectedTimeSlot.price_quater_ur
      ) {
        this.durationPrices.push({
          name: 'Quarter - ' + this.selectedTimeSlot.price_quater,
          nameUnreserved: 'Quarter - ' + this.selectedTimeSlot.price_quater_ur,
          key: 'Q',
        });
      }
      if (
        this.selectedTimeSlot.price_half_year ||
        this.selectedTimeSlot.price_half_year_ur
      ) {
        this.durationPrices.push({
          name: 'Half Year - ' + this.selectedTimeSlot.price_half_year,
          nameUnreserved:
            'Half Year - ' + this.selectedTimeSlot.price_half_year_ur,
          key: 'H',
        });
      }
      if (
        this.selectedTimeSlot.price_year ||
        this.selectedTimeSlot.price_year_ur
      ) {
        this.durationPrices.push({
          name: 'Year - ' + this.selectedTimeSlot.price_year,
          nameUnreserved: 'Year - ' + this.selectedTimeSlot.price_year_ur,
          key: 'Y',
        });
      }
    }
  }

  saveButtonEnabled() {
    return !(
      this.studentName &&
      this.studentPhone &&
      this.feesPaid &&
      this.startDate &&
      this.endDate &&
      (this.isFreeSlot ||
        (this.startHour &&
          this.startMinute &&
          this.endHour &&
          this.endMinute)) &&
      this.studentPhone.toString().length === 10 &&
      (this.subscriptionType === 'unreserved' || this.selectedSeat)
    );
  }

  saveSubscription() {
    const isRenew = this.renewSubscriptionVisible;
    const startDate = isRenew ? this.renewStartDate : this.startDate;
    const endDate = isRenew ? this.renewEndDate : this.endDate;

    if (this.isEndDateEarlier(startDate || '', endDate || '')) {
      this.messageService.add({
        severity: 'error',
        summary: 'Date Updated failed.',
        detail: 'End Date cannot be earlier than start date.',
        life: 3000,
      });
      return;
    }

    const formatDate = (date: Date | string | undefined) => {
      if (!date) return '';
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const addDays = (date: Date | string | undefined, days: number) => {
      if (!date) return undefined;
      const d = new Date(date);
      d.setDate(d.getDate() + days);
      return d;
    };

    const startTime = isRenew
      ? this.renewIsFreeSlot
        ? ''
        : this.renewSelectedTimeSlot?.slot_start
      : this.isFreeSlot
        ? ''
        : this.formatManualTime(
            this.startHour,
            this.startMinute,
            this.startPeriod,
          );

    const endTime = isRenew
      ? this.renewIsFreeSlot
        ? ''
        : this.renewSelectedTimeSlot?.slot_end
      : this.isFreeSlot
        ? ''
        : this.formatManualTime(this.endHour, this.endMinute, this.endPeriod);

    const createSubscriptionPayload = {
      library_id: this.selectedLibrary?.id,
      library_seat: isRenew
        ? this.selectedRenewSubscription?.library_seat || '0'
        : this.subscriptionType === 'unreserved'
          ? '0'
          : this.selectedSeat,
      customer_id: isRenew
        ? this.selectedRenewSubscription?.customer_id
        : this.selectedStudent?.customer_id,
      customer_name: isRenew
        ? this.selectedRenewSubscription?.customer_name
        : this.studentName,
      customer_phone: isRenew
        ? this.selectedRenewSubscription?.customer_phone
        : this.studentPhone,
      customer_emergency_phone: isRenew ? '' : this.studentEmergencyPhone,
      customer_email: isRenew
        ? this.selectedRenewSubscription?.customer_email
        : this.studentEmail || '',
      order_start_date: formatDate(startDate),
      order_end_date: formatDate(addDays(endDate, 1)),
      library_start_time: startTime,
      library_start_end: endTime,
      slot_id: isRenew
        ? this.renewSelectedTimeSlot?.id
        : this.isFreeSlot
          ? null
          : this.selectedTimeSlot?.id || null,
      fees_paid: isRenew ? this.renewFeesPaid : this.feesPaid,
      payment_mode: isRenew ? this.renewPaymentMode : this.paymentMode,
    };

    if (!this.loading) {
      this.loading = true;
      this.libraryService
        .createSubscription(createSubscriptionPayload)
        .subscribe(
          (result: any) => {
            this.loading = false;
            this.cancelAddSubscription();
            this.renewSubscriptionVisible = false;
            this.getSubscriptions(); // Refresh list
            this.messageService.add({
              severity: 'success',
              summary: 'Subscription Created',
              detail: 'Subscription has been created successfully.',
              life: 3000,
            });
          },
          (err) => {
            this.loading = false;
            this.messageService.add({
              severity: 'error',
              summary: 'Subscription Error',
              detail: 'Error in creating subscription.',
              life: 3000,
            });
          },
        );
    }
  }

  private setEndOfDay(date: Date | string): Date {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  private isEndDateEarlier(
    startDate: Date | string,
    endDate: Date | string,
  ): boolean {
    const s = new Date(startDate);
    const e = new Date(endDate);
    return e < s;
  }

  restrictToNumbers(event: any) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      event.preventDefault();
    }
  }

  onPasteNumbers(event: ClipboardEvent) {
    const clipboardData = event.clipboardData;
    const pastedText = clipboardData?.getData('text');
    if (pastedText && !/^\d+$/.test(pastedText)) {
      event.preventDefault();
    }
  }

  formatManualTime(hour: string, minute: string, period: string): string {
    if (!hour || !minute) return '';

    let h = parseInt(hour);
    if (period === 'PM' && h < 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;

    return `${String(h).padStart(2, '0')}:${minute.padStart(2, '0')}:00`;
  }

  formatTime(date: Date | undefined): string {
    if (!date) return '';
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}:00`;
  }
  confirmDelete(event: Event, subscription: any) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to delete this subscription?',
      icon: 'pi pi-info-circle',
      acceptButtonProps: {
        label: 'Delete',
        severity: 'danger',
      },
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true,
      },
      accept: () => {
        this.deleteSubscription(subscription);
      },
    });
  }

  deleteSubscription(subscription: any) {
    this.loading = true;
    this.libraryService
      .disableSubscription(this.selectedLibrary.id, subscription.id)
      .subscribe(
        (result) => {
          this.loading = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Subscription Deleted',
            detail: 'Subscription has been deleted successfully.',
            life: 3000,
          });
          this.getSubscriptions(); // Refresh list
        },
        (err) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Delete Failed',
            detail: 'Failed to delete subscription.',
            life: 3000,
          });
        },
      );
  }

  openRenewSubscription(subscription: any) {
    this.selectedRenewSubscription = { ...subscription };
    this.renewStartDate = this.getDate(subscription.order_end_date);
    this.renewEndDate = undefined;
    this.renewFeesPaid = '';
    this.renewIsFreeSlot = !subscription.slot_id;

    this.renewSubscriptionVisible = true;
  }

  renewSaveButtonEnabled() {
    return !(this.renewStartDate && this.renewEndDate && this.renewFeesPaid);
  }

  newFromRenew() {
    this.renewSubscriptionVisible = false;
    this.openAddSubscriptionModal();
  }

  openEditDrawer(subscription: any) {
    this.editingSubscription = { ...subscription };
    this.editStartDate = new Date(subscription.order_start_date);
    this.editEndDate = this.setEndOfDayMinus(
      new Date(subscription.order_end_date),
    );
    this.setEditingTimeSlotFromSubscription(subscription);
    this.editSubscriptionDrawerVisible = true;
  }

  closeEditDrawer() {
    this.editSubscriptionDrawerVisible = false;
    this.editingSubscription = {};
    this.editStartDate = undefined;
    this.editEndDate = undefined;
    this.editingSelectedTimeSlot = null;
  }

  saveSubscriptionEdits() {
    if (
      this.isEndDateEarlier(this.editStartDate || '', this.editEndDate || '')
    ) {
      this.messageService.add({
        severity: 'error',
        summary: 'Date Update Failed',
        detail: 'End Date cannot be earlier than start date.',
        life: 3000,
      });
      return;
    }
    this.loading = true;
    const formatDate = (date: Date | undefined) => {
      if (!date) return '';
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const addDays = (date: Date | string | undefined, days: number) => {
      if (!date) return undefined;
      const d = new Date(date);
      d.setDate(d.getDate() + days);
      return d;
    };

    const data = {
      subscription_id: this.editingSubscription.id,
      updatedStartDate: formatDate(this.editStartDate),
      updatedEndDate: formatDate(addDays(this.editEndDate, 1)),
      customer_name: this.editingSubscription.customer_name,
      customer_phone: this.editingSubscription.customer_phone,
      slot_id: this.editingSelectedTimeSlot?.id,
      slot_end: this.editingSelectedTimeSlot?.slot_end,
      slot_start: this.editingSelectedTimeSlot?.slot_start,
      emergency_contact: this.editingSubscription?.customer_emergency_phone,
    };

    this.libraryService.changeSubscriptionStartDate(data).subscribe(
      (res: any) => {
        this.loading = false;
        this.getSubscriptions();
        this.closeEditDrawer();
        this.messageService.add({
          severity: 'success',
          summary: 'Subscription Updated',
          detail: 'Subscription has been updated.',
          life: 3000,
        });
      },
      (err: any) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Update Failed',
          detail: 'Failed to update subscription.',
          life: 3000,
        });
      },
    );
  }

  private setEditingTimeSlotFromSubscription(subscription: any) {
    const applyMatch = () => {
      this.editingSelectedTimeSlot = this.findSlotForSubscription(subscription);
    };

    if (!this.timeSlots || this.timeSlots.length === 0) {
      this.libraryService
        .getSlots(this.selectedLibrary.id)
        .subscribe((result: any) => {
          this.timeSlots = [...result.slots];
          applyMatch();
        });
    } else {
      applyMatch();
    }
  }

  private findSlotForSubscription(subscription: any) {
    return (this.timeSlots || []).find((s: any) => {
      const idMatch = subscription.slot_id && s.id === subscription.slot_id;

      const subStartMin = this.timeStringToMinutes(
        subscription.library_start_time,
      );
      const subEndMin = this.timeStringToMinutes(subscription.library_end_time);
      const slotStartMin = this.timeStringToMinutes(s.slot_start);
      const slotEndMin = this.timeStringToMinutes(s.slot_end);

      const timeMatch =
        subStartMin !== null &&
        subEndMin !== null &&
        slotStartMin !== null &&
        slotEndMin !== null &&
        subStartMin === slotStartMin &&
        subEndMin === slotEndMin;

      return idMatch || timeMatch;
    });
  }

  private timeStringToMinutes(value: string | undefined | null): number | null {
    if (!value || typeof value !== 'string') return null;
    const v = value.trim(),
      match24 = v.match(/^([0-1]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);

    if (match24) {
      const h = parseInt(match24[1], 10);
      const m = parseInt(match24[2], 10);
      return h * 60 + m;
    }

    const match12 = v.match(
      /^\s*(0?[1-9]|1[0-2]):([0-5]\d)\s*([AaPp][Mm])\s*$/,
    );

    if (match12) {
      let h = parseInt(match12[1], 10);
      const m = parseInt(match12[2], 10);
      const mer = match12[3].toUpperCase();
      if (mer === 'PM' && h !== 12) h += 12;
      if (mer === 'AM' && h === 12) h = 0;
      return h * 60 + m;
    }

    return null;
  }

  to12Hour(value: string | undefined | null): string {
    if (!value) return '';
    const minutes = this.timeStringToMinutes(value);

    if (minutes === null) return value;

    let h = Math.floor(minutes / 60);
    const m = minutes % 60,
      mer = h >= 12 ? 'PM' : 'AM';
    h = h % 12;

    if (h === 0) h = 12;
    const hh = h.toString().padStart(2, '0'),
      mm = m.toString().padStart(2, '0');

    return `${hh}:${mm} ${mer}`;
  }

  getDate(date: any) {
    return new Date(date);
  }

  setEndOfDayMinus(date: Date | string): Date {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    return d;
  }

  convertToIST(date: string | Date): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
}
