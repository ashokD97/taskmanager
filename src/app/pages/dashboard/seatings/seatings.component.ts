import { Component, OnInit } from '@angular/core';
import { SeatLayoutComponent } from '../../../shared/components/seat-layout/seat-layout.component';
import { PanelModule } from 'primeng/panel';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { InputIcon } from 'primeng/inputicon';
import { IconField } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { DividerModule } from 'primeng/divider';
import { CardModule } from 'primeng/card';
import { BadgeModule } from 'primeng/badge';
import { MenuModule } from 'primeng/menu';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { LibraryService } from '../../../shared/services/library.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { UserService } from '../../../shared/services/user.service';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { ToastModule } from 'primeng/toast';
import { PopoverModule } from 'primeng/popover';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { MessageModule } from 'primeng/message';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { CarouselModule } from 'primeng/carousel';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { TabsModule } from 'primeng/tabs';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DrawerModule } from 'primeng/drawer';
import { TextareaModule } from 'primeng/textarea';
import { AccordionModule } from 'primeng/accordion';

interface SeatData {
  library_seat: number;
  slotData: any[];
}

@Component({
  selector: 'app-seatings',
  imports: [
    PanelModule,
    ButtonModule,
    RouterModule,
    SelectButtonModule,
    FormsModule,
    InputIcon,
    IconField,
    InputTextModule,
    DividerModule,
    CardModule,
    BadgeModule,
    MenuModule,
    TagModule,
    CommonModule,
    DialogModule,
    AutoCompleteModule,
    RadioButtonModule,
    SelectModule,
    DatePickerModule,
    PaginatorModule,
    ConfirmPopupModule,
    ToastModule,
    PopoverModule,
    LoaderComponent,
    MessageModule,
    CarouselModule,
    OverlayBadgeModule,
    TabsModule,
    ToggleSwitchModule,
    DrawerModule,
    TextareaModule,
    AccordionModule,
    SeatLayoutComponent,
  ],
  templateUrl: './seatings.component.html',
  styleUrl: './seatings.component.scss',
  providers: [ConfirmationService, MessageService],
})
export class SeatingsComponent implements OnInit {
  visible: boolean = false;
  items: MenuItem[] | undefined;
  searchStudentResult: any[] = [];
  timeSlots: any[] = [];
  selectedStudent: any = {};
  gender!: string;
  startDate: Date | undefined;
  endDate: Date | undefined;
  renewStartDate: Date | undefined;
  renewEndDate: Date | undefined;
  selectedTimeSlot: any = null;
  renewSelectedTimeSlot: any = null;
  selectedDuration: any = null;
  selectedLibrary: any = {};
  selectedSeat!: number;
  selectedSubscriptionId: any = '';
  first: number = 0;
  rows: number = 20;
  studentName: string = '';
  studentPhone: string = '';
  studentEmergencyPhone: string = '';
  studentEmail = '';
  durationPrices: any[] = [
    // { name: 'Month - 1000', key: 'M' },
    // { name: 'Quarter - 3000', key: 'Q' },
    // { name: 'Half Year - 5000', key: 'H' },
    // { name: 'Year - 10000', key: 'Y' },
  ];

  stateOptions: any[] = [
    { label: 'All', value: 'all', count: 0 },
    { label: 'Allocated', value: 'allocated', count: 0 },
    { label: 'Empty', value: 'Empty', count: 0 },
  ];

  value: string = 'all';
  searchValue: string = '';
  seatings: SeatData[] = [];
  filteredSeatings: any[] = [];
  allSeatings: any[] = [];
  slotPrices: any = {};
  searchQuery: string = '';
  date: any;
  loading = false;
  updateDateModal = false;
  updateDatesModal = false;
  selectedSubscription: any = {};
  isAdmin = false;
  updateStartDate: Date | undefined;
  updateEndDate: Date | undefined;
  allUnreservedSubs: any[] = [];
  unreservedSubs: any[] = [];
  groupedUnreservedSubs: any[] = [];
  editState: 'unreserved' | '' = '';
  multiCurrentSubscriptionId: any = {};
  feesPaid = '';
  renewFeesPaid = '';
  paymentMode = 'Online';
  renewPaymentMode = 'Online';
  today: Date = new Date();
  responsiveOptions = [
    {
      breakpoint: '1400px',
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: '1199px',
      numVisible: 3,
      numScroll: 1,
    },
    {
      breakpoint: '767px',
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: '575px',
      numVisible: 1,
      numScroll: 1,
    },
  ];
  seatChangeVisible = false;
  activeSeatSubscriptions: any[] = [];
  allSeatSubscriptions: any[] = [];
  searchQueryCurrentState = '';
  searchQueryNewSeat = '';
  activeSeatSubscriptionsAll: any[] = [];
  allSeatSubscriptionsAll: any[] = [];
  currentSelectedSeat: any = {};
  newSelectedSeat: any = {};
  isFreeSlot = false;
  renewIsFreeSlot = false;
  noteContent = '';
  tagName = '';
  noteTitle = '';
  editSubscriptionDrawerVisible = false;
  editingSubscription: any = {};
  editStartDate: Date | undefined;
  editEndDate: Date | undefined;
  editingSelectedTimeSlot: any = null;
  addEditNoteVisible = false;
  noteTarget: 'seat' | 'subscription' = 'seat';
  notesSeatNumber: number | string | null = null;
  notesSeatSubscriptions: any[] = [];
  notesSelectedSubscriptionId: any = null;
  renewSubscriptionVisible = false;
  selectedRenewSubscription: any = {};
  selectedSeatSubscriptions: any[] = [];
  currentSelectedSeatSub = 0;
  seatNotesMap: Record<number | string, any[]> = {};
  subscriptionNotesMap: Record<number, any[]> = {};
  editingSeatNotes: Record<
    string,
    { title: string; content: string; tag: string }
  > = {};
  editingSubNotes: Record<
    string,
    { title: string; content: string; tag: string }
  > = {};
  currentUser: any = {};
  unreservedSubNote = false;
  notesSubId: any[] = [];
  expiredUnreservedSubs: any[] = [];
  layoutVisible = false;

  constructor(
    private libraryService: LibraryService,
    private localstorageService: LocalstorageService,
    private userService: UserService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private authService: AuthenticationService,
  ) {
    this.isAdmin = this.authService.isAdmin;
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) || {};
    this.currentUser =
      this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT) || {};
  }

  private getUserId() {
    return (
      (this as any).currentUser?.accountId ||
      (this as any).currentUser?.user_id ||
      null
    );
  }

  private getUserName() {
    return (
      (this as any).currentUser?.name ||
      (this as any).currentUser?.username ||
      ''
    );
  }

  private getEntityId() {
    return (
      (this as any).selectedLibrary?.id ||
      (this as any).currentUser?.entityId ||
      ''
    );
  }

  ngOnInit() {
    this.items = [
      {
        label: 'Options',
        items: [
          {
            label: 'Edit',
            icon: 'pi pi-pen-to-square',
            command: () => {
              this.editSeat();
            },
          },
          {
            label: 'Empty Seat',
            icon: 'pi pi-trash',
          },
        ],
      },
    ];
    this.getSeatingsData();
    this.getSlotPrices();
    this.getExpiredUnreservedSubscriptions();
  }

  getExpiredUnreservedSubscriptions() {
    this.libraryService
      .getExpiredUnreservedSubscriptions(this.getEntityId())
      .subscribe((result: any) => {
        this.expiredUnreservedSubs = result;
      });
  }

  getSlotPrices() {
    this.libraryService
      .getSlots(this.getEntityId())
      .subscribe((result: any) => {
        this.timeSlots = [...result.slots];
      });
  }

  getBadgeSeverity(label: string) {
    // Determine the severity based on the label
    switch (label) {
      case 'Allocated':
        return 'success';
      case 'Empty':
        return 'danger';
      default:
        return 'info';
    }
  }

  editSeat(seatings?: any, emptySeat?: boolean) {
    this.editState = '';
    this.selectedSeat = seatings.library_seat;
    // console.log(this.selectedSeat);
    if (!emptySeat) {
      const selectedStudent = this.allSeatings.find(
        (seat) => seat.library_seat == this.selectedSeat,
      );
      // console.log(selectedStudent);
    }
    this.visible = true;
  }

  openEditDrawer(subscription: any) {
    this.editingSubscription = { ...subscription };
    this.editStartDate = new Date(subscription.order_start_date);

    this.editEndDate = this.setEndOfDayMinus(
      new Date(subscription.order_end_date),
    );
    console.log(this.editEndDate);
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
    const data = {
      subscription_id: this.editingSubscription.id,
      updatedStartDate: this.convertToIST(
        this.editStartDate?.toISOString() || '',
      ),
      updatedEndDate: this.convertToIST(
        this.setEndOfDay(this.editEndDate || '')?.toISOString() || '',
      ),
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
        this.allSeatings = this.allSeatings.map((seat: any) => {
          if (seat.library_seat === this.editingSubscription.library_seat) {
            seat.slotData = seat.slotData.map((sub: any) => {
              if (sub.id === this.editingSubscription.id) {
                return {
                  ...sub,
                  order_start_date: this.convertToIST(
                    this.editStartDate?.toISOString() || '',
                  ),
                  order_end_date: this.convertToIST(
                    this.setEndOfDay(this.editEndDate || '')?.toISOString() ||
                      '',
                  ),
                  customer_name: this.editingSubscription.customer_name,
                  customer_phone: this.editingSubscription.customer_phone,
                  library_start_time:
                    (this.editingSelectedTimeSlot?.id
                      ? this.to12Hour(this.editingSelectedTimeSlot?.slot_start)
                      : '') || sub.library_start_time,
                  library_end_time:
                    (this.editingSelectedTimeSlot?.id
                      ? this.to12Hour(this.editingSelectedTimeSlot?.slot_end)
                      : '') || sub.library_end_time,
                };
              }
              return sub;
            });
          }
          return seat;
        });
        if (!this.editingSubscription.library_seat) {
          this.unreservedSubs = this.unreservedSubs.map((s) => {
            if (s.id == this.editingSubscription.id) {
              return {
                ...s,
                order_start_date: this.convertToIST(
                  this.editStartDate?.toISOString() || '',
                ),
                order_end_date: this.convertToIST(
                  this.setEndOfDay(this.editEndDate || '')?.toISOString() || '',
                ),
                customer_name: this.editingSubscription.customer_name,
                customer_phone: this.editingSubscription.customer_phone,
                library_start_time: res.updatedSlotStart
                  ? res.updatedSlotStart
                  : '',
                library_end_time: res.updatedSlotEnd ? res.updatedSlotEnd : '',
              };
            }
            return s;
          });
          this.allUnreservedSubs = this.allUnreservedSubs.map((s) => {
            if (s.id == this.editingSubscription.id) {
              return {
                ...s,
                order_start_date: this.convertToIST(
                  this.editStartDate?.toISOString() || '',
                ),
                order_end_date: this.convertToIST(
                  this.setEndOfDay(this.editEndDate || '')?.toISOString() || '',
                ),
                customer_name: this.editingSubscription.customer_name,
                customer_phone: this.editingSubscription.customer_phone,
                library_start_time: res.updatedSlotStart
                  ? res.updatedSlotStart
                  : '',
                library_end_time: res.updatedSlotEnd ? res.updatedSlotEnd : '',
              };
            }
            return s;
          });
        }
        this.filterSeatings(this.value);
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

  deleteSubscriptionFromDrawer() {
    this.selectedSubscriptionId = this.editingSubscription.id;
    this.disableSubscription();
    this.closeEditDrawer();
  }

  openSeatChangeFromDrawer() {
    this.currentSelectedSeat = this.editingSubscription;
    this.seatChangeVisible = true;
  }

  openNotesFromEditDrawer() {
    if (!this.editingSubscription || !this.editingSubscription.library_seat) {
      return;
    }
    const seat = this.allSeatings.find(
      (s: any) => s.library_seat === this.editingSubscription.library_seat,
    );
    if (seat) {
      this.openNotesDrawerForSeat(seat);
      if (this.notesSeatSubscriptions && this.notesSeatSubscriptions.length) {
        this.noteTarget = 'subscription';
        this.notesSelectedSubscriptionId = this.editingSubscription.id;
      } else {
        this.noteTarget = 'seat';
        this.notesSelectedSubscriptionId = null;
      }
    }
  }

  openEditDrawerBySeat(seat: any) {
    if (!seat || !Array.isArray(seat.slotData) || seat.slotData.length === 0) {
      return;
    }
    const currentId =
      this.multiCurrentSubscriptionId[seat.library_seat] ??
      seat.slotData[0]?.id;
    const sub =
      seat.slotData.find((s: any) => s.id === currentId) || seat.slotData[0];
    this.openEditDrawer(sub);
  }

  openEditDrawerUnreserved(sub: any) {
    this.openEditDrawer(sub);
  }

  closeDialog() {
    this.visible = false;
  }

  search(event: any) {
    if (event.query && event.query.length > 2) {
      this.userService
        .searchUser(event.query, this.selectedLibrary.id)
        .subscribe((result) => {
          // console.log(result);
          this.searchStudentResult = result.sort(
            (a: any, b: any) => b.customer_id > a.cutomer_id,
          );
        });
    } else {
      this.searchStudentResult = [];
    }
  }

  getSeatingsData() {
    this.loading = true;
    this.libraryService.getSubscription(this.getEntityId(), true).subscribe(
      (result) => {
        this.loading = false;
        this.stateOptions[0].count = this.selectedLibrary.seats;

        this.value = 'all';
        const seatingsData = [];
        const allocatedSeats = result.map((seat) => seat.library_seat);
        this.unreservedSubs = result.filter((s) => !s.library_seat);
        this.allUnreservedSubs = result.filter((s) => !s.library_seat);
        for (let i = 1; i <= this.selectedLibrary.seats; i++) {
          if (!allocatedSeats.includes(i)) {
            seatingsData.push({
              library_seat: i,
              slotData: [],
            });
          } else {
            const seatData = result.filter((seat) => seat.library_seat == i);
            seatingsData.push({
              library_seat: i,
              slotData: seatData,
            });
          }
        }
        this.allSeatings = seatingsData;
        // console.log(
        //   'data check ',
        //   this.allSeatings.filter((seat) => seat.slotData.length)
        // );
        this.stateOptions[1].count = this.allSeatings.filter(
          (seat) => seat.slotData.length,
        ).length;
        this.stateOptions[2].count = this.allSeatings.filter(
          (seat) => !seat.slotData.length,
        ).length;
        this.filterSeatings();
        this.groupUnreservedSubs();
        this.activeSeatSubscriptionsAll = result.filter(
          (seat) => seat.library_seat,
        );
        this.allSeatSubscriptionsAll = this.allSeatings;
        this.fetchNotes();
      },
      (err) => {
        this.loading = false;
      },
    );
  }

  closeLayout(event: any) {
    this.layoutVisible = false;
  }

  private fetchNotes() {
    if (!this.selectedLibrary?.id) return;

    this.libraryService.getSeatNotes(this.selectedLibrary.id).subscribe(
      (list: any[]) => {
        const seatMap: Record<number, any[]> = {};
        const subMap: Record<number, any[]> = {};

        (list || []).forEach((n: any) => {
          if (n?.target === 'seat') {
            const key = Number(n.seatNumber);
            seatMap[key] = seatMap[key] || [];
            seatMap[key].push(n);
          } else if (n?.target === 'subscription') {
            const key = Number(n.subscriptionId);
            if (!key && key !== 0) return;
            subMap[key] = subMap[key] || [];
            subMap[key].push(n);
          }
          this.notesSubId.push(n.subscriptionId);
        });

        this.seatNotesMap = seatMap;
        this.subscriptionNotesMap = subMap;
      },
      () => {},
    );
  }

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
    this.seatings = this.filteredSeatings.slice(
      this.first,
      this.first + this.rows,
    );
  }

  filterSeatings(value?: string) {
    if (value) {
      this.value = value;
    }
    switch (this.value) {
      case 'all':
        this.filteredSeatings = this.allSeatings;
        break;
      case 'allocated':
        this.filteredSeatings = this.allSeatings.filter(
          (seat) => seat.slotData.length,
        );
        break;
      case 'Empty':
        this.filteredSeatings = this.allSeatings.filter(
          (seat) => !seat.slotData.length,
        );
        break;
      default:
        this.filteredSeatings = this.allSeatings;
    }
    if (this.searchValue) {
      this.filteredSeatings = this.filteredSeatings.filter((seat) => {
        return seat.slotData.filter(
          (s: any) =>
            s.customer_name
              ?.toLowerCase()
              .includes(this.searchValue.toLowerCase()) ||
            s.customer_phone
              ?.toLowerCase()
              .includes(this.searchValue.toLowerCase()),
        ).length;
      });
      this.unreservedSubs = this.allUnreservedSubs.filter(
        (seat) =>
          seat.customer_name
            ?.toLowerCase()
            .includes(this.searchValue.toLowerCase()) ||
          seat.customer_phone
            ?.toLowerCase()
            .includes(this.searchValue.toLowerCase()),
      );
    } else {
      this.unreservedSubs = this.allUnreservedSubs;
    }
    this.seatings = this.filteredSeatings.slice(0, this.rows);
    this.groupUnreservedSubs();
  }

  groupUnreservedSubs() {
    const groups: any = {};
    this.unreservedSubs.forEach((sub) => {
      let key = 'Free Slot';
      if (sub.library_start_time && sub.library_end_time) {
        key = `${sub.library_start_time} - ${sub.library_end_time}`;
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(sub);
    });

    this.groupedUnreservedSubs = Object.keys(groups).map((key) => ({
      timeSlot: key,
      subs: groups[key],
      count: groups[key].length,
    }));

    // Sort: Free Slot last, others by time
    this.groupedUnreservedSubs.sort((a, b) => {
      if (a.timeSlot === 'Free Slot') return 1;
      if (b.timeSlot === 'Free Slot') return -1;
      return a.timeSlot.localeCompare(b.timeSlot);
    });
  }

  selectStudent(student: any) {
    this.selectedStudent = student;
    this.studentName = student.customer_name;
    this.studentPhone = student.customer_phone;
    this.studentEmergencyPhone = student.customer_emergency_phone;
    this.studentEmail = student.customer_email;
    // console.log(student, this.selectedStudent);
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
      (this.isFreeSlot || this.selectedTimeSlot?.slot_start) &&
      (this.isFreeSlot || this.selectedTimeSlot?.slot_end) &&
      this.endDate &&
      this.studentPhone.toString().length === 10
    );
  }

  renewSaveButtonEnabled() {
    return !(
      this.selectedRenewSubscription &&
      this.renewFeesPaid &&
      this.renewStartDate &&
      (this.renewIsFreeSlot || this.renewSelectedTimeSlot?.slot_start) &&
      (this.renewIsFreeSlot || this.renewSelectedTimeSlot?.slot_end) &&
      this.renewEndDate
    );
  }

  saveSubscription() {
    const isRenew = this.renewSubscriptionVisible;
    const startDate = isRenew ? this.renewStartDate : this.startDate;
    const endDate = isRenew ? this.renewEndDate : this.endDate;
    const startTime = isRenew
      ? this.renewIsFreeSlot
        ? ''
        : this.renewSelectedTimeSlot?.slot_start
      : this.isFreeSlot
        ? ''
        : this.selectedTimeSlot?.slot_start;
    const endTime = isRenew
      ? this.renewIsFreeSlot
        ? ''
        : this.renewSelectedTimeSlot?.slot_end
      : this.isFreeSlot
        ? ''
        : this.selectedTimeSlot?.slot_end;
    if (this.isEndDateEarlier(startDate || '', endDate || '')) {
      this.messageService.add({
        severity: 'error',
        summary: 'Date Updated failed.',
        detail: 'End Date cannot be earlier than start date.',
        life: 3000,
      });
      return;
    }

    const createSubscriptionPayload = {
      library_id: this.selectedLibrary?.id,
      library_seat: isRenew
        ? this.selectedRenewSubscription?.library_seat || '0'
        : this.editState == 'unreserved'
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
      order_start_date: startDate,
      order_end_date: this.setEndOfDay(endDate || ''),
      library_start_time: startTime,
      library_start_end: endTime,
      duration_price: this.selectedDuration?.name,
      slot_id: isRenew
        ? this.renewSelectedTimeSlot?.id
        : this.selectedTimeSlot?.id,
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
            this.cancelEdit();
            this.closeDialog();
            this.renewSubscriptionVisible = false;
            // this.getSeatingsData();
            this.allSeatings = this.allSeatings.map((seat: any) => {
              if (
                seat.library_seat === createSubscriptionPayload.library_seat
              ) {
                const subsData = {
                  customer_email: createSubscriptionPayload.customer_email,
                  customer_id: createSubscriptionPayload.customer_id,
                  customer_name: createSubscriptionPayload.customer_name,
                  customer_phone: createSubscriptionPayload.customer_phone,
                  id: result.insertId,
                  is_active: true,
                  library_start_time:
                    createSubscriptionPayload.library_start_time,
                  library_end_time: createSubscriptionPayload.library_start_end,
                  library_name: this.selectedLibrary.name,
                  library_seat: createSubscriptionPayload.library_seat,
                  order_start_date: createSubscriptionPayload.order_start_date,
                  order_end_date: createSubscriptionPayload.order_end_date,
                };

                seat.slotData = [...(seat.slotData || []), subsData];
              }

              return seat;
            });

            if (
              this.editState == 'unreserved' ||
              createSubscriptionPayload.library_seat == '0'
            ) {
              this.allUnreservedSubs.push({
                customer_email: createSubscriptionPayload.customer_email,
                customer_id: createSubscriptionPayload.customer_id,
                customer_name: createSubscriptionPayload.customer_name,
                customer_phone: createSubscriptionPayload.customer_phone,
                id: result.insertId,
                is_active: true,
                library_start_time:
                  createSubscriptionPayload.library_start_time,
                library_end_time: createSubscriptionPayload.library_start_end,
                library_name: this.selectedLibrary.name,
                library_seat: '0',
                order_start_date: createSubscriptionPayload.order_start_date,
                order_end_date: createSubscriptionPayload.order_end_date,
              });

              // this.unreservedSubs.push({
              //   customer_email: createSubscriptionPayload.customer_email,
              //   customer_id: createSubscriptionPayload.customer_id,
              //   customer_name: createSubscriptionPayload.customer_name,
              //   customer_phone: createSubscriptionPayload.customer_phone,
              //   id: result.insertId,
              //   is_active: true,
              //   library_start_time:
              //     createSubscriptionPayload.library_start_time,
              //   library_end_time: createSubscriptionPayload.library_start_end,
              //   library_name: this.selectedLibrary.name,
              //   library_seat: '0',
              //   order_start_date: createSubscriptionPayload.order_start_date,
              //   order_end_date: createSubscriptionPayload.order_end_date,
              // });
              this.groupUnreservedSubs();
            }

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

  cancelEdit() {
    this.searchQuery = '';
    this.studentName = '';
    this.studentPhone = '';
    this.studentEmergencyPhone = '';
    this.studentEmail = '';
    this.startDate = undefined;
    this.endDate = undefined;
    this.selectedTimeSlot = null;
    this.selectedDuration = null;
    this.visible = false;
    this.selectedStudent = {};
    this.feesPaid = '';
    this.isFreeSlot = false;
  }

  confirmDelete(event: Event, subscription?: any) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Do you want to empty this seat?',
      icon: 'pi pi-info-circle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Empty',
        severity: 'danger',
      },
      accept: () => {
        if (!this.selectedSubscriptionId) {
          this.selectedSubscriptionId = subscription.slotData[0].id;
        }
        this.disableSubscription();
      },
    });
  }

  disableSubscription() {
    this.libraryService
      .disableSubscription(this.selectedLibrary.id, this.selectedSubscriptionId)
      .subscribe((result) => {
        // this.getSeatingsData();
        this.seatings = this.seatings.map((seat: any) => {
          return {
            ...seat,
            slotData: seat.slotData.filter(
              (sub: any) => sub.id !== this.selectedSubscriptionId,
            ),
          };
        });

        this.allSeatings = this.allSeatings.map((seat: any) => {
          return {
            ...seat,
            slotData: seat.slotData.filter(
              (sub: any) => sub.id !== this.selectedSubscriptionId,
            ),
          };
        });

        this.unreservedSubs = this.unreservedSubs.filter(
          (sub: any) => sub.id !== this.selectedSubscriptionId,
        );

        this.allUnreservedSubs = this.allUnreservedSubs.filter(
          (sub: any) => sub.id !== this.selectedSubscriptionId,
        );

        this.messageService.add({
          severity: 'error',
          summary: 'Disabled Subscription',
          detail: 'Subscription has been disabled.',
          life: 3000,
        });
        this.filterSeatings();
      });
  }

  searchRecords(event: any) {
    this.searchValue = event.target.value;
    this.filterSeatings();
  }

  dateChangeSelected() {
    // console.log(this.date, this.selectedSubscription);
    if (this.date > new Date(this.selectedSubscription.order_start_date)) {
      // if (true) {
      this.messageService.add({
        severity: 'error',
        summary: 'Incorrect Date',
        detail: 'Date change allowed for date before payment date.',
        life: 3000,
      });
    } else {
      this.loading = true;
      const data = {
        subscription_id: this.selectedSubscription.id,
        updatedStartDate: this.convertToIST(this.date),
      };
      this.libraryService.changeSubscriptionStartDate(data).subscribe(
        (res) => {
          this.loading = false;
          this.updateDateModal = false;
          // const index = this.allSeatings.findIndex(
          //   (seat) => seat.id === res.id
          // );
          // this.allSeatings[index].order_start_date = res.updatedStartDate;
          // this.allSeatings[index].order_end_date = res.updatedEndDate;
          // this.getSeatingsData();
          this.allSeatings = this.allSeatings.map((seat: any) => {
            if (seat.library_seat === this.selectedSubscription.library_seat) {
              seat.slotData = seat.slotData.map((sub: any) => {
                if (sub.id === this.selectedSubscription.id) {
                  return {
                    ...sub,
                    order_start_date: this.convertToIST(this.date),
                  };
                }
                return sub;
              });
            }
            return seat;
          });

          this.messageService.add({
            severity: 'success',
            summary: 'Date Updated',
            detail: 'Subscription duration has been updated.',
            life: 3000,
          });
        },
        (err) => {
          this.loading = false;
          this.updateDateModal = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Date Updated failed.',
            detail: 'Subscription duration update failed.',
            life: 3000,
          });
        },
      );
    }
  }

  updatePopoverDate(date: any) {
    this.date = [new Date(date)];
  }

  openDateUpdateModal(subscription: any) {
    this.selectedSubscription = subscription;
    this.updateStartDate = new Date(subscription.order_start_date);
    this.updateEndDate = this.setEndOfDayMinus(
      new Date(subscription.order_end_date),
    );
    this.updateDatesModal = true;
  }

  saveUpdatedDates() {
    if (
      this.isEndDateEarlier(
        this.updateStartDate || '',
        this.updateEndDate || '',
      )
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
    const data = {
      subscription_id: this.selectedSubscription.id,
      updatedStartDate: this.convertToIST(
        this.updateStartDate?.toISOString() || '',
      ),
      updatedEndDate: this.convertToIST(
        this.setEndOfDay(this.updateEndDate || '')?.toISOString() || '',
      ),
    };

    this.libraryService.changeSubscriptionStartDate(data).subscribe(
      (res: any) => {
        this.loading = false;
        this.updateDatesModal = false;

        this.allSeatings = this.allSeatings.map((seat: any) => {
          if (seat.library_seat === this.selectedSubscription.library_seat) {
            seat.slotData = seat.slotData.map((sub: any) => {
              if (sub.id === this.selectedSubscription.id) {
                return {
                  ...sub,
                  order_start_date: this.convertToIST(
                    this.updateStartDate?.toISOString() || '',
                  ),
                  order_end_date: this.convertToIST(
                    this.setEndOfDay(this.updateEndDate || '')?.toISOString() ||
                      '',
                  ),
                };
              }
              return sub;
            });
          }
          return seat;
        });

        this.messageService.add({
          severity: 'success',
          summary: 'Dates Updated',
          detail: 'Subscription dates have been updated successfully.',
          life: 3000,
        });
      },
      (err: any) => {
        this.loading = false;
        this.updateDatesModal = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Date Update Failed',
          detail: 'Failed to update subscription dates.',
          life: 3000,
        });
      },
    );
  }

  convertToIST(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr); // Treat as UTC initially
    const options: Intl.DateTimeFormatOptions = {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    };

    // Format using Indian Standard Time
    const parts = new Intl.DateTimeFormat('en-CA', options).formatToParts(date);

    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;

    return `${year}-${month}-${day}`;
  }

  convertToISTFull(dateStr: string): string {
    if (!dateStr) return 'No date';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Invalid date';

      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      };
      return new Intl.DateTimeFormat('en-IN', options).format(date);
    } catch {
      return 'Invalid date';
    }
  }

  subtractOneDay(dateStr: string) {
    const date = new Date(dateStr);
    date.setDate(date.getDate() - 1);
    return date.toISOString();
  }
  getSlotData(data: any) {
    return data.slotData;
  }

  // private getOrderEndDate = (): string => {
  //   const todayDate = new Date(getOrderStartDate());
  //   switch (selectedSubscription.toString()) {
  //     case '1':
  //       todayDate.setDate(todayDate.getDate() + 7);
  //       break;
  //     case '2':
  //       todayDate.setMonth(todayDate.getMonth() + 1);
  //       break;
  //     case '3':
  //       todayDate.setMonth(todayDate.getMonth() + 3);
  //       break;
  //     case '4':
  //       todayDate.setMonth(todayDate.getMonth() + 6);
  //       break;
  //     case '5':
  //       todayDate.setMonth(todayDate.getMonth() + 12);
  //       break;
  //   }
  //   return todayDate.toISOString();
  // };

  addUnreserved() {
    this.editState = 'unreserved';
    this.visible = true;
  }

  openNotesDrawerForSeat(seat: any) {
    this.addEditNoteVisible = true;
    this.unreservedSubNote = false;
    this.notesSeatNumber = seat?.library_seat ?? null;
    this.notesSeatSubscriptions = Array.isArray(seat?.slotData)
      ? seat.slotData
      : [];

    if (!this.notesSeatSubscriptions.length) {
      this.noteTarget = 'seat';
      this.notesSelectedSubscriptionId = null;
    } else if (this.noteTarget === 'subscription') {
      this.notesSelectedSubscriptionId =
        this.notesSelectedSubscriptionId ?? this.notesSeatSubscriptions[0]?.id;
    } else {
      this.noteTarget = 'seat';
      this.notesSelectedSubscriptionId = null;
    }

    this.noteTitle = '';
    this.noteContent = '';
    this.tagName = '';
    this.editingSeatNotes = {};
    this.editingSubNotes = {};
  }

  openNotesDrawerForUnreserved(sub: any) {
    this.notesSeatSubscriptions = [sub];
    this.notesSelectedSubscriptionId = sub?.id;
    this.noteTarget = 'subscription';
    this.addEditNoteVisible = true;
    this.unreservedSubNote = true;
    this.noteTitle = '';
    this.noteContent = '';
    this.tagName = '';
    this.editingSeatNotes = {};
    this.editingSubNotes = {};
  }

  getCurrentSeatNotes(): any[] {
    if (!this.notesSeatNumber) return [];
    return this.seatNotesMap[this.notesSeatNumber] || [];
  }

  getCurrentSubscriptionNotes(): any[] {
    if (this.noteTarget !== 'subscription') return [];
    const subsOnSeat = (this.notesSeatSubscriptions || []).map(
      (s: any) => s.id,
    );
    const combined: any[] = [];
    subsOnSeat.forEach((sid: any) => {
      const list = this.subscriptionNotesMap[sid] || [];
      list.forEach((n: any) => combined.push(n));
    });
    return combined;
  }

  getSubscriptionName(subscriptionId: any): string {
    const sub = (this.notesSeatSubscriptions || []).find(
      (s: any) => s.id === subscriptionId,
    );
    return sub?.customer_name || '-';
  }

  startEditSeatNote(note: any) {
    this.editingSeatNotes[note.id] = {
      title: note.title,
      content: note.content,
      tag: note.tag || '',
    };
  }

  cancelEditSeatNote(note: any) {
    delete this.editingSeatNotes[note.id];
  }

  saveSeatNoteEdit(note: any) {
    const payload = {
      libraryId: this.selectedLibrary?.id,
      seatNumber: this.notesSeatNumber,
      target: 'seat',
      subscriptionId: null,
      title: this.editingSeatNotes[note.id]?.title || note.title,
      content: this.editingSeatNotes[note.id]?.content || note.content,
      tag: this.editingSeatNotes[note.id]?.tag || note.tag || '',
      _id: note._id || note.id,
      userId: this.getUserId(),
      userName: this.getUserName(),
    };

    this.loading = true;
    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        this.loading = false;
        const list = this.seatNotesMap[this.notesSeatNumber || 0] || [],
          serverNote =
            (res?.notes && Array.isArray(res.notes) && res.notes[0]) ||
            res?.note ||
            (Array.isArray(res) && res[0]) ||
            null;

        const updated = list.map((n: any) => {
          const isMatch =
            (n.id && (n.id === note.id || n.id === note._id)) ||
            (n._id && (n._id === note.id || n._id === note._id));
          if (isMatch) {
            if (serverNote) {
              return {
                ...serverNote,
                id: serverNote._id || serverNote.id,
                _id: serverNote._id || serverNote.id,
              };
            }

            return {
              ...n,
              title: payload.title,
              content: payload.content,
              tag: payload.tag,
            };
          }

          return n;
        });

        this.seatNotesMap[this.notesSeatNumber || 0] = updated;
        delete this.editingSeatNotes[note._id];
        this.messageService.add({
          severity: 'success',
          summary: 'Note Saved',
          detail: 'Seat note updated.',
          life: 2000,
        });
      },
      () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Save Failed',
          detail: 'Could not save note changes.',
          life: 3000,
        });
      },
    );
  }

  startEditSubNote(note: any) {
    this.editingSubNotes[note.id] = {
      title: note.title,
      content: note.content,
      tag: note.tag || '',
    };
  }

  cancelEditSubNote(note: any) {
    delete this.editingSubNotes[note._id];
  }

  saveSubNoteEdit(note: any) {
    const payload = {
      libraryId: this.selectedLibrary?.id,
      seatNumber: this.notesSeatNumber,
      target: 'subscription',
      subscriptionId: note.subscriptionId || this.notesSelectedSubscriptionId,
      title: this.editingSubNotes[note._id]?.title || note.title,
      content: this.editingSubNotes[note._id]?.content || note.content,
      tag: this.editingSubNotes[note._id]?.tag || note.tag || '',
      _id: note._id || note.id,
      userId: this.getUserId(),
      userName: this.getUserName(),
    };

    this.loading = true;
    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        this.loading = false;

        const key = payload.subscriptionId,
          list = this.subscriptionNotesMap[key] || [],
          serverNote =
            (res?.notes && Array.isArray(res.notes) && res.notes[0]) ||
            res?.note ||
            (Array.isArray(res) && res[0]) ||
            null;

        const updated = list.map((n: any) => {
          const isMatch =
            (n.id && (n.id === note.id || n.id === note._id)) ||
            (n._id && (n._id === note.id || n._id === note._id));

          if (isMatch) {
            if (serverNote) {
              return {
                ...serverNote,
                id: serverNote._id || serverNote.id,
                _id: serverNote._id || serverNote.id,
              };
            }

            return {
              ...n,
              title: payload.title,
              content: payload.content,
              tag: payload.tag,
            };
          }

          return n;
        });

        this.subscriptionNotesMap[key] = updated;
        delete this.editingSubNotes[note._id];
        this.messageService.add({
          severity: 'success',
          summary: 'Note Saved',
          detail: 'Subscription note updated.',
          life: 2000,
        });
      },
      () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Save Failed',
          detail: 'Could not save note changes.',
          life: 3000,
        });
      },
    );
  }

  deleteSeatNote(note: any) {
    if (!note?._id) return;

    const payload = { _id: note._id, libraryId: this.selectedLibrary?.id };

    this.loading = true;
    this.libraryService.deleteSeatNote(payload).subscribe(
      () => {
        this.loading = false;
        const key = Number(this.notesSeatNumber || 0);
        this.seatNotesMap[key] = (this.seatNotesMap[key] || []).filter(
          (n: any) => (n.id || n._id) !== note._id,
        );
        this.messageService.add({
          severity: 'success',
          summary: 'Note Deleted',
          detail: 'Seat note removed.',
          life: 2000,
        });
      },
      () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Delete Failed',
          detail: 'Could not delete note.',
          life: 3000,
        });
      },
    );
  }

  deleteSubNote(note: any) {
    if (!note?._id) return;

    const payload = { _id: note._id, libraryId: this.selectedLibrary?.id };

    this.loading = true;
    this.libraryService.deleteSeatNote(payload).subscribe(
      () => {
        this.loading = false;
        const key = Number(
          note.subscriptionId || this.notesSelectedSubscriptionId,
        );
        this.subscriptionNotesMap[key] = (
          this.subscriptionNotesMap[key] || []
        ).filter((n: any) => (n.id || n._id) !== note._id);
        this.notesSubId = this.notesSubId.filter(
          (n) => n !== note.subscriptionId,
        );
        this.messageService.add({
          severity: 'success',
          summary: 'Note Deleted',
          detail: 'Subscription note removed.',
          life: 2000,
        });
      },
      () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Delete Failed',
          detail: 'Could not delete note.',
          life: 3000,
        });
      },
    );
  }

  cancelNote() {
    this.addEditNoteVisible = false;
    this.notesSeatNumber = null;
    this.notesSeatSubscriptions = [];
    this.notesSelectedSubscriptionId = null;
    this.noteTarget = 'seat';
    this.noteTitle = '';
    this.noteContent = '';
    this.tagName = '';
  }

  saveNote() {
    const payload = {
      libraryId: this.selectedLibrary?.id,
      seatNumber: this.notesSeatNumber,
      target: this.noteTarget,
      subscriptionId:
        this.noteTarget === 'subscription'
          ? this.notesSelectedSubscriptionId
          : null,
      title: this.noteTitle,
      content: this.noteContent,
      tag: this.tagName || '',
      userId: this.getUserId(),
      userName: this.getUserName(),
    };

    this.loading = true;
    this.libraryService.saveSeatNote(payload).subscribe(
      (res: any) => {
        this.loading = false;
        this.addEditNoteVisible = false;
        const serverNotes =
            (res && res.notes && Array.isArray(res.notes) && res.notes) ||
            (res && res.note && [res.note]) ||
            (Array.isArray(res) && res) ||
            [],
          serverNote = serverNotes[0] || null,
          fallback = {
            createdAt: new Date().toISOString(),
            ...payload,
          } as any,
          noteToPush = serverNote
            ? ({
                ...(serverNote as any),
                id: (serverNote as any).id || (serverNote as any)._id,
              } as any)
            : fallback;

        if (this.noteTarget === 'seat') {
          const key = Number(this.notesSeatNumber || 0);

          this.seatNotesMap[key] = [
            ...(this.seatNotesMap[key] || []),
            noteToPush,
          ];
        } else if (payload.subscriptionId) {
          const key = Number(payload.subscriptionId);

          this.subscriptionNotesMap[key] = [
            ...(this.subscriptionNotesMap[key] || []),
            noteToPush,
          ];
        }

        this.noteTitle = '';
        this.noteContent = '';
        this.tagName = '';
        this.notesSubId.push(payload.subscriptionId);
        this.messageService.add({
          severity: 'success',
          summary: 'Note Saved',
          detail:
            this.noteTarget === 'seat'
              ? `Saved note for Seat ${this.notesSeatNumber}`
              : `Saved note for Subscription ${this.notesSelectedSubscriptionId}`,
          life: 2500,
        });
      },
      () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Save Failed',
          detail: 'Could not save note. Please try again.',
          life: 3000,
        });
      },
    );
  }

  getNotesSelectedSubscription() {
    return (this.notesSeatSubscriptions || []).find(
      (s: any) => s.id === this.notesSelectedSubscriptionId,
    );
  }

  multiSlotPage(event: any, seat: any) {
    this.multiCurrentSubscriptionId[seat.library_seat] =
      seat.slotData[event.page].id;
  }

  private isEndDateEarlier(start: string | Date, end: string | Date): boolean {
    const startDate = new Date(start);
    const endDate = new Date(end);

    // Compare timestamps
    return endDate.getTime() < startDate.getTime();
  }

  private setEndOfDay(date: Date | string): Date {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    return d;
  }

  private setEndOfDayMinus(date: Date | string): Date {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    return d;
  }

  restrictToNumbers(event: KeyboardEvent) {
    if (!/[0-9]/.test(event.key)) {
      event.preventDefault();
    }
  }

  onPasteNumbers(event: ClipboardEvent) {
    const pastedData = event.clipboardData?.getData('text') || '';
    if (!/^\d+$/.test(pastedData)) {
      event.preventDefault();
    }
  }

  searchActiveSeats(event: any) {
    if (event.query) {
      this.activeSeatSubscriptions = this.activeSeatSubscriptionsAll
        .filter((element) => {
          return (
            element.customer_phone?.includes(event.query) ||
            element.customer_name
              .toLowerCase()
              .includes(event.query.toLowerCase())
          );
        })
        .sort((a: any, b: any) => a.library_seat - b.library_seat);
    } else {
      this.activeSeatSubscriptions = [];
    }
  }

  selectStudentSeat(seat: any) {
    this.currentSelectedSeat = seat;
    this.searchQueryCurrentState = '';
  }

  searchAllSeats(event: any) {
    if (event.query) {
      this.allSeatSubscriptions = this.allSeatSubscriptionsAll
        .filter((element) => {
          return element.library_seat.toString().includes(event.query);
        })
        .sort((a: any, b: any) => a.library_seat - b.library_seat);
    } else {
      this.allSeatSubscriptions = [];
    }
  }

  selectNewSeat(seat: any) {
    this.newSelectedSeat = seat;
    this.searchQueryNewSeat = '';
  }

  changeSeat() {
    const payload = {
      newSeatNumber: this.newSelectedSeat.library_seat,
      subscriptionId: this.currentSelectedSeat.id,
      customer_id: this.currentSelectedSeat.customer_id,
      library_seat: this.currentSelectedSeat.library_seat,
    };
    this.loading = true;
    this.libraryService.changeSeat(payload).subscribe(
      (res) => {
        this.loading = false;
        this.seatChangeVisible = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Seat Changed',
          detail: 'Seat has been changed successfully.',
          life: 3000,
        });
      },
      (err: any) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Seat Change Failed',
          detail: 'Failed to change seat.',
          life: 3000,
        });
      },
    );
  }

  openRenewSubscription(sub: any) {
    this.selectedRenewSubscription = sub;
    console.log(sub);
    if (sub.library_seat) {
      this.getSubscriptionsBySeat(sub.library_seat);
    } else {
      this.selectedRenewSubscription.library_start_end =
        this.selectedRenewSubscription.library_end_time;
      this.renewStartDate = new Date(
        this.selectedRenewSubscription?.order_end_date,
      );
    }
    this.renewSubscriptionVisible = true;
  }

  getDate(dateStr: string) {
    return new Date(dateStr || '');
  }

  newFromRenew() {
    this.renewSubscriptionVisible = false;
    this.editSeat(this.selectedRenewSubscription, true);
  }

  private getSubscriptionsBySeat(seat: any) {
    this.selectedSeatSubscriptions = [];
    const payload = {
      library_id: this.selectedLibrary?.id,
      library_seat: seat,
    };
    this.libraryService.getSubscriptionsBySeat(payload).subscribe((res) => {
      if (res.length) {
        this.selectedSeatSubscriptions = this.getDistinctByCustomerId(
          res || [],
        ).slice(0, 6);
        this.selectedRenewSubscription =
          this.selectedSeatSubscriptions[0] || [];
        this.currentSelectedSeatSub = this.selectedRenewSubscription?.id;
        this.renewStartDate = new Date(
          this.selectedRenewSubscription?.order_end_date,
        );
      }
    });
  }

  private getDistinctByCustomerId(records: any[]): any[] {
    const map = new Map<string | number, any>();

    for (const record of records) {
      const existing = map.get(record.customer_id);
      // Keep the one with higher id
      if (!existing || record.id > existing.id) {
        map.set(record.customer_id, record);
      }
    }
    // Convert map values back to array and sort by id descending
    return Array.from(map.values()).sort((a, b) => b.id - a.id);
  }
}
