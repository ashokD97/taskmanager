import { Component, Input } from '@angular/core';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
} from 'primeng/autocomplete';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { LibraryService } from '../../../shared/services/library.service';
import { AdminService } from '../../../shared/services/admin.service';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { DatePickerModule } from 'primeng/datepicker';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputNumberModule } from 'primeng/inputnumber';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { ColorPickerModule } from 'primeng/colorpicker';
import { InputTextModule } from 'primeng/inputtext';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { ChipModule } from 'primeng/chip';
import { AccordionModule } from 'primeng/accordion';
import { BadgeModule } from 'primeng/badge';
import { TabsModule } from 'primeng/tabs';
import { MessageModule } from 'primeng/message';
import { Fluid } from 'primeng/fluid';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
@Component({
  selector: 'app-library-details',
  imports: [
    CommonModule,
    AutoCompleteModule,
    FormsModule,
    FloatLabel,
    CardModule,
    TableModule,
    ButtonModule,
    TagModule,
    DialogModule,
    DatePickerModule,
    FloatLabelModule,
    InputNumberModule,
    ConfirmPopupModule,
    ToastModule,
    ColorPickerModule,
    InputTextModule,
    InputGroupModule,
    InputGroupAddonModule,
    ChipModule,
    AccordionModule,
    BadgeModule,
    TabsModule,
    MessageModule,
    Fluid,
    ToggleSwitchModule,
  ],
  templateUrl: './library-details.component.html',
  styleUrl: './library-details.component.scss',
  providers: [ConfirmationService, MessageService],
})
export class LibraryDetailsComponent {
  @Input() passedLibraryDetails: any = {};
  @Input() isLibraryProfile: boolean = false;
  libraries: any[] = [];
  selectedLibrary!: any;
  currentLibrary: any = {};
  slots: any[] = [];
  slotEditVisible = false;
  addOrEdit = '';
  slot_start: Date[] | undefined;
  slot_end: Date[] | undefined;
  price_day: number = 0;
  price_day_ur: number = 0;
  price_week: number = 0;
  price_week_ur: number = 0;
  price_month: number = 0;
  price_month_ur: number = 0;
  price_quarter: number = 0;
  price_quarter_ur: number = 0;
  price_half_year: number = 0;
  price_half_year_ur: number = 0;
  price_year: number = 0;
  price_year_ur: number = 0;
  loading = false;
  selectedSlot: any = {};
  addSeatPriceVisible = false;
  tag_name = '';
  tag_color = '';
  selectedSlotIndex = 0;
  seatNumbersRegex = '';
  seatNumbers: any[] = [];
  seat_price_day: number = 0;
  seat_price_day_ur: number = 0;
  seat_price_week: number = 0;
  seat_price_week_ur: number = 0;
  seat_price_month: number = 0;
  seat_price_month_ur: number = 0;
  seat_price_quarter: number = 0;
  seat_price_quarter_ur: number = 0;
  seat_price_half_year: number = 0;
  seat_price_half_year_ur: number = 0;
  seat_price_year: number = 0;
  seat_price_year_ur: number = 0;
  seatPriceOverrides: any[] = [];
  seatPriceRecords: any[] = [];
  addEditTaggedSeats = '';
  addCustomDaysVisible = false;
  originalSeatPriceData: any = {};
  customDaysCount = 0;
  customDaysPriceUnreserved = 0;
  customDaysPriceReserved = 0;
  libraryAddOns: any[] = [];
  addOnEditable: any = {};
  addLibraryAddOnVisible = false;
  firstBookingAddOn = false;
  mandatoryAddOn = false;
  addOnCode = '';
  addOnLabel = '';
  addOnAmount = '';
  addOnDiscount = '';
  includeUnpublished = false;
  activeTabIndex = 0;
  discounts: any[] = [];
  discountEditVisible = false;
  selectedDiscount: any = {};
  constructor(
    private notificationsService: NotificationsService,
    private libraryService: LibraryService,
    private adminService: AdminService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) {}

  ngOnInit() {
    if (this.passedLibraryDetails && this.passedLibraryDetails.id) {
      this.currentLibrary = this.passedLibraryDetails;
      this.getLibraryDetails();
      this.getSeatPrices();
      this.getLibraryCharges();
      this.getLibraryDiscounts();
    }
  }

  searchLibraries(event: AutoCompleteCompleteEvent) {
    this.notificationsService
      .searchLibraries(event.query, this.includeUnpublished)
      .subscribe((res: any) => {
        this.libraries = res;
      });
  }

  getLibraryDetails() {
    this.adminService
      .getLibraryDetails(this.currentLibrary.id)
      .subscribe((res: any) => {
        this.slots = res;
      });
  }

  getSeatPrices() {
    this.adminService
      .getSeatPrices(this.currentLibrary.id)
      .subscribe((res: any) => {
        this.seatPriceRecords = res || [];
        let number = 1;

        this.seatPriceRecords.forEach((record) => {
          record.id = number++;
        });
      });
  }

  getLibraryCharges() {
    this.adminService
      .getLibraryCharges(this.currentLibrary.id)
      .subscribe((res: any) => {
        this.libraryAddOns = res.charges || [];
      });
  }

  onLibrarySelect() {
    this.currentLibrary = this.selectedLibrary;
    this.getLibraryDetails();
    this.getSeatPrices();
    this.getLibraryCharges();
  }

  setActiveTab(index: any) {
    this.activeTabIndex = parseInt(index);
  }

  openAddSlot() {
    this.clearSlotData();
    this.addOrEdit = 'Add';
    this.slotEditVisible = true;
  }

  editSlot(slot: any) {
    this.selectedSlot = slot;
    this.addOrEdit = 'Edit';
    this.slotEditVisible = true;
    this.slot_start = slot.slot_start.replace(/:00$/, '');
    this.slot_end = slot.slot_end.replace(/:00$/, '');
    this.price_day = slot.price_day;
    this.price_day_ur = slot.price_day_ur;
    this.price_week = slot.price_week;
    this.price_week_ur = slot.price_week_ur;
    this.price_month = slot.price_month;
    this.price_month_ur = slot.price_month_ur;
    this.price_quarter = slot.price_quater;
    this.price_quarter_ur = slot.price_quater_ur;
    this.price_half_year = slot.price_half_year_ur;
    this.price_half_year_ur = slot.price_half_year_ur;
    this.price_year = slot.price_year;
    this.price_year_ur = slot.price_year_ur;
  }

  disableSlot(slot: any) {
    this.adminService
      .disableSlot({ libraryId: this.currentLibrary.id, slotId: slot.id })
      .subscribe(
        (res) => {
          this.messageService.add({
            severity: 'info',
            summary: 'Success',
            detail: 'Library Slot Disbaled.',
            life: 3000,
          });
          this.getLibraryDetails();
        },
        (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Failed',
            detail: 'Unable to update slot status.',
            life: 3000,
          });
        },
      );
  }

  submitSlot() {
    this.loading = true;

    const payload = this.preparePayload();
    const isAlreadyExists = this.slots.some((slot) => {
      return (
        slot.slot_start === payload.slot_start &&
        slot.slot_end === payload.slot_end
      );
    });
    if (this.addOrEdit == 'Add') {
      if (isAlreadyExists) {
        this.loading = false;

        return this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Slot already exists.',
        });
      }

      this.adminService.addSlot(payload).subscribe(
        (res) => {
          this.loading = false;
          this.slotEditVisible = false;
          this.getLibraryDetails();
        },
        (err) => {
          this.loading = false;
        },
      );
    } else if (this.addOrEdit == 'Edit') {
      this.adminService
        .editSlot({ ...payload, slotId: this.selectedSlot.id })
        .subscribe(
          (res) => {
            this.loading = false;
            this.slotEditVisible = false;
            this.getLibraryDetails();
          },
          (err) => {
            this.loading = false;
          },
        );
    } else {
      console.error('Please set add or edit.');
    }
  }

  checkDataChange() {
    const payload = this.preparePayload();
    const isAlreadyExists = this.slots.some((slot) => {
      return (
        slot.slot_start === payload.slot_start &&
        slot.slot_end === payload.slot_end &&
        slot.price_day === payload.price_day &&
        slot.price_day_ur === payload.price_day_ur &&
        slot.price_week === payload.price_week &&
        slot.price_week_ur === payload.price_week_ur &&
        slot.price_month === payload.price_month &&
        slot.price_month_ur === payload.price_month_ur &&
        slot.price_quater === payload.price_quarter &&
        slot.price_quater_ur === payload.price_quarter_ur &&
        slot.price_half_year === payload.price_half_year &&
        slot.price_half_year_ur === payload.price_half_year_ur &&
        slot.price_year === payload.price_year &&
        slot.price_year_ur === payload.price_year_ur
      );
    });

    if (isAlreadyExists) return true;
    else return false;
  }

  saveCustomDaysPrice() {
    this.addCustomDaysVisible = false;
  }

  closeAddCustomDays() {
    this.addCustomDaysVisible = false;
  }

  librayAddOnPlus() {
    this.addLibraryAddOnVisible = true;
  }

  closeAddLibraryAddOn() {
    this.addLibraryAddOnVisible = false;
  }

  saveLibraryAddOn() {
    const payload = {
      library_id: this.currentLibrary.id,
      charge: {
        code: this.addOnCode,
        first_booking: this.firstBookingAddOn,
        mandatory: this.mandatoryAddOn,
        label: this.addOnLabel,
        amount: this.addOnAmount || 0,
        discount: this.addOnDiscount || 0,
        status: false,
      },
    };
    this.saveLibraryCharges(payload);
  }

  private saveLibraryCharges(payload: any) {
    this.loading = true;
    this.adminService.saveLibraryCharges(payload).subscribe(
      (res) => {
        this.loading = false;
        this.closeAddLibraryAddOn();
        this.getLibraryCharges();
      },
      (error) => {
        this.loading = false;
      },
    );
  }

  private preparePayload() {
    console.log('payload :', this.slot_start, this.slot_end);
    return {
      libraryId: this.currentLibrary.id,
      slot_start: this.normalizeTime(this.slot_start),
      slot_end: this.normalizeTime(this.slot_end),
      price_day: this.price_day,
      price_day_ur: this.price_day_ur,
      price_week: this.price_week,
      price_week_ur: this.price_week_ur,
      price_month: this.price_month,
      price_month_ur: this.price_month_ur,
      price_quarter: this.price_quarter,
      price_quarter_ur: this.price_quarter_ur,
      price_half_year: this.price_half_year,
      price_half_year_ur: this.price_half_year_ur,
      price_year: this.price_year,
      price_year_ur: this.price_year_ur,
    };
  }

  private getFormattedSlotTime(inputDate: any) {
    console.log('input date:', inputDate);
    const date = new Date(inputDate); // current date and time

    // Get time only (HH:MM)
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${hours}:${minutes}:00`;
  }

  private normalizeTime(value: unknown): Date | string | false {
    if (value instanceof Date) {
      return this.getFormattedSlotTime(value);
    }

    if (typeof value === 'string') {
      const hhmmssRegex = /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/;
      const hhmmRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

      if (hhmmssRegex.test(value)) {
        return value; // Already in HH:mm:ss format
      }

      if (hhmmRegex.test(value)) {
        return `${value}:00`; // Convert HH:mm to HH:mm:00
      }

      return false; // Invalid time format
    }

    return false; // Not a string or Date
  }

  closeSlotAddEdit() {
    this.slotEditVisible = false;
    this.clearSlotData();
  }

  clearSlotData() {
    this.slot_start = undefined;
    this.slot_end = undefined;
    this.price_day = 0;
    this.price_day_ur = 0;
    this.price_week = 0;
    this.price_week_ur = 0;
    this.price_month = 0;
    this.price_month_ur = 0;
    this.price_quarter = 0;
    this.price_quarter_ur = 0;
    this.price_half_year = 0;
    this.price_half_year_ur = 0;
    this.price_year = 0;
    this.price_year_ur = 0;
    this.selectedSlot = {};
  }

  enableSlot(slot: any) {
    this.adminService
      .enableSlot({ libraryId: this.currentLibrary.id, slotId: slot.id })
      .subscribe(
        (res) => {
          this.messageService.add({
            severity: 'info',
            summary: 'Success',
            detail: 'Library Slot Enabled.',
            life: 3000,
          });
          this.getLibraryDetails();
        },
        (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Failed',
            detail: 'Unable to update slot status.',
            life: 3000,
          });
        },
      );
  }

  changeSlotStatus(event: Event, slot: any) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to proceed?',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Save',
      },
      accept: () => {
        if (slot.status) {
          this.disableSlot(slot);
        } else {
          this.enableSlot(slot);
        }
      },
      reject: () => {
        // this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'You have rejected', life: 3000 });
      },
    });
  }

  openAddSeatPrice() {
    this.addEditTaggedSeats = 'Add';
    this.seatNumbers = [];
    this.seatNumbersRegex = '';
    this.tag_color = '';
    this.tag_name = '';
    this.seat_price_day = 0;
    this.seat_price_day_ur = 0;
    this.seat_price_week = 0;
    this.seat_price_week_ur = 0;
    this.seat_price_month = 0;
    this.seat_price_month_ur = 0;
    this.seat_price_quarter = 0;
    this.seat_price_quarter_ur = 0;
    this.seat_price_half_year = 0;
    this.seat_price_half_year_ur = 0;
    this.seat_price_year = 0;
    this.seat_price_year_ur = 0;
    this.seatPriceOverrides = [];
    this.selectedSlotIndex = 0;
    this.originalSeatPriceData = {};
    this.addSeatPriceVisible = true;
  }

  calculateSeats() {
    const regex = /[^0-9,\-]/;
    this.seatNumbers = [];
    if (regex.test(this.seatNumbersRegex)) {
      this.messageService.add({
        severity: 'error',
        summary: 'Failed',
        detail: 'Unable to calculate seats.',
        life: 3000,
      });
    } else {
      const nums = this.parseMixedInput(this.seatNumbersRegex);
      if (nums && nums.length) {
        this.seatNumbers = nums;
      }
    }
  }

  onSeatChipRemove(item: any) {
    const filteredResult = this.seatNumbers.filter((s) => s != item);
    this.seatNumbers = filteredResult;
  }

  selectSlot(index: any) {
    this.saveCurrentSeatPrices();
    this.selectedSlotIndex = index;
    this.setSeatOverridePrices(index);
  }

  checkSeatOverride() {
    this.saveCurrentSeatPrices();
    const payload = {
      library_id: this.currentLibrary.id,
      seat_numbers: this.seatNumbers,
      price_overrides: this.generateAllSlotPriceOverrides(),
      tag_name: this.tag_name,
      tag_color: this.tag_color,
    };

    if (this.addEditTaggedSeats === 'Add') {
      const isAlreadyExists = this.seatPriceRecords.some((record) => {
        return (
          record.tag_name === payload.tag_name ||
          payload.seat_numbers.some(
            (seat: any) => seat.toString() === record.seat_number.toString(),
          )
        );
      });
      return isAlreadyExists;
    } else {
      return !this.hasSeatPriceDataChanged();
    }
  }

  hasSeatPriceDataChanged(): boolean {
    if (
      !this.originalSeatPriceData ||
      Object.keys(this.originalSeatPriceData).length === 0
    )
      return false;

    if (
      this.originalSeatPriceData.tag_name !== this.tag_name ||
      this.originalSeatPriceData.tag_color !== this.tag_color
    )
      return true;

    const originalSeats = this.originalSeatPriceData.seatNumbers || [];
    if (
      originalSeats.length !== this.seatNumbers.length ||
      !originalSeats.every((seat: any) => this.seatNumbers.includes(seat))
    )
      return true;

    const originalOverrides =
      this.originalSeatPriceData.seatPriceOverrides || [];
    if (originalOverrides.length !== this.seatPriceOverrides.length)
      return true;

    for (let i = 0; i < this.seatPriceOverrides.length; i++) {
      const current = this.seatPriceOverrides[i];
      const original = originalOverrides.find(
        (o: any) => o.slot_id === current.slot_id,
      );

      if (!original) return true;

      if (
        current.price_day !== original.price_day ||
        current.price_day_ur !== original.price_day_ur ||
        current.price_week !== original.price_week ||
        current.price_week_ur !== original.price_week_ur ||
        current.price_month !== original.price_month ||
        current.price_month_ur !== original.price_month_ur ||
        current.price_quarter !== original.price_quarter ||
        current.price_quarter_ur !== original.price_quarter_ur ||
        current.price_half_year !== original.price_half_year ||
        current.price_half_year_ur !== original.price_half_year_ur ||
        current.price_year !== original.price_year ||
        current.price_year_ur !== original.price_year_ur
      )
        return true;
    }

    return false;
  }

  saveSeatOverride() {
    this.saveCurrentSeatPrices();
    const payload = {
      id:
        this.addEditTaggedSeats === 'Edit'
          ? this.originalSeatPriceData.id
          : null,
      library_id: this.currentLibrary.id,
      seat_numbers: this.seatNumbers,
      price_overrides: this.generateAllSlotPriceOverrides(),
      tag_name: this.tag_name,
      tag_color: this.tag_color,
    };

    let tagExists = false,
      seatExists = false;

    for (const record of this.seatPriceRecords) {
      if (record.id !== payload.id) {
        if (record.tag_name === payload.tag_name) tagExists = true;

        if (
          payload.seat_numbers.some(
            (seat: any) => seat.toString() === record.seat_number.toString(),
          )
        )
          seatExists = true;
      }
    }

    if ((tagExists || seatExists) && this.addEditTaggedSeats !== 'Edit') {
      let detail = '';

      if (tagExists && seatExists)
        detail = 'Both tag name and seat number already exist.';
      else if (tagExists) detail = 'Tag name already exists.';
      else if (seatExists) detail = 'Seat number already exists.';

      return this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail,
      });
    }

    this.adminService.setSeatPrices(payload).subscribe(
      (res) => {
        this.addSeatPriceVisible = false;
        this.messageService.add({
          severity: 'info',
          summary: 'Success',
          detail: 'Seat pricing saved successfully.',
          life: 3000,
        });
        this.getSeatPrices();
      },
      (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Failed',
          detail: 'Failed to update seat pricing.',
          life: 3000,
        });
      },
    );
  }

  onTaggedSeatRemove(item: any) {
    const payload = {
      library_id: this.currentLibrary.id,
      seat_number: item.seat_number,
    };
    this.adminService.removeSeatOverride(payload).subscribe((res) => {
      this.getSeatPrices();
    });
  }

  editTaggedSeats(item: any) {
    const taggedSeats = this.getTaggedSeats(item),
      seats = taggedSeats.map((s) => s.seat_number),
      recordId = taggedSeats[0]?.id || null;

    this.addEditTaggedSeats = 'Edit';
    this.seatNumbers = seats;
    this.tag_name = item.tag_name;
    this.tag_color = item.tag_color;
    this.seatPriceOverrides = taggedSeats[0]?.overrides || [];
    this.originalSeatPriceData = {
      id: recordId,
      tag_name: this.tag_name,
      tag_color: this.tag_color,
      seatNumbers: [...this.seatNumbers],
      seatPriceOverrides: JSON.parse(JSON.stringify(this.seatPriceOverrides)),
    };
    this.setSeatOverridePrices();
    this.addSeatPriceVisible = true;
  }

  openAddCustomDays() {
    this.addCustomDaysVisible = true;
  }

  changeAddOnStatus(item: any) {
    const payload = {
      library_id: this.currentLibrary.id,
      charge: { ...item, status: !item.status },
    };
    this.saveLibraryCharges(payload);
  }

  editAddOn(item: any) {}

  saveAddOn(item: any) {}

  private setSeatOverridePrices(index = 0) {
    const checkIndex = this.seatPriceOverrides.findIndex(
      (s) => s.slot_id == this.slots[index].id,
    );
    if (checkIndex >= 0) {
      this.seat_price_day = this.seatPriceOverrides[checkIndex].price_day;
      this.seat_price_day_ur = this.seatPriceOverrides[checkIndex].price_day_ur;
      this.seat_price_week = this.seatPriceOverrides[checkIndex].price_week;
      this.seat_price_week_ur =
        this.seatPriceOverrides[checkIndex].price_week_ur;
      this.seat_price_month = this.seatPriceOverrides[checkIndex].price_month;
      this.seat_price_month_ur =
        this.seatPriceOverrides[checkIndex].price_month_ur;
      this.seat_price_quarter =
        this.seatPriceOverrides[checkIndex].price_quarter;
      this.seat_price_quarter_ur =
        this.seatPriceOverrides[checkIndex].price_quarter_ur;
      this.seat_price_half_year =
        this.seatPriceOverrides[checkIndex].price_half_year;
      this.seat_price_half_year_ur =
        this.seatPriceOverrides[checkIndex].price_half_year_ur;
      this.seat_price_year = this.seatPriceOverrides[checkIndex].price_year;
      this.seat_price_year_ur =
        this.seatPriceOverrides[checkIndex].price_year_ur;
    } else {
      this.seat_price_day = 0;
      this.seat_price_day_ur = 0;
      this.seat_price_week = 0;
      this.seat_price_week_ur = 0;
      this.seat_price_month = 0;
      this.seat_price_month_ur = 0;
      this.seat_price_quarter = 0;
      this.seat_price_quarter_ur = 0;
      this.seat_price_half_year = 0;
      this.seat_price_half_year_ur = 0;
      this.seat_price_year = 0;
      this.seat_price_year_ur = 0;
    }
  }

  private generateAllSlotPriceOverrides() {
    this.saveCurrentSeatPrices();

    const allOverrides = [];

    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i],
        existingOverride = this.seatPriceOverrides.find(
          (override) => override.slot_id === slot.id,
        );

      if (existingOverride) allOverrides.push(existingOverride);
      else {
        allOverrides.push({
          slot_id: slot.id,
          slot_start: slot.slot_start,
          slot_end: slot.slot_end,
          price_day: 0,
          price_day_ur: 0,
          price_week: 0,
          price_week_ur: 0,
          price_month: 0,
          price_month_ur: 0,
          price_quarter: 0,
          price_quarter_ur: 0,
          price_half_year: 0,
          price_half_year_ur: 0,
          price_year: 0,
          price_year_ur: 0,
        });
      }
    }

    return allOverrides;
  }

  private saveCurrentSeatPrices() {
    const slot = this.slots[this.selectedSlotIndex];
    const data = {
      slot_id: slot.id,
      slot_start: slot.slot_start,
      slot_end: slot.slot_end,
      price_day: this.seat_price_day,
      price_day_ur: this.seat_price_day_ur,
      price_week: this.seat_price_week,
      price_week_ur: this.seat_price_week_ur,
      price_month: this.seat_price_month,
      price_month_ur: this.seat_price_month_ur,
      price_quarter: this.seat_price_quarter,
      price_quarter_ur: this.seat_price_quarter_ur,
      price_half_year: this.seat_price_half_year,
      price_half_year_ur: this.seat_price_half_year_ur,
      price_year: this.seat_price_year,
      price_year_ur: this.seat_price_year_ur,
    };
    const checkIndex = this.seatPriceOverrides.findIndex(
      (s) => s.slot_id == slot.id,
    );
    if (checkIndex < 0) {
      this.seatPriceOverrides.push(data);
    } else {
      this.seatPriceOverrides[checkIndex] = data;
    }
  }

  get seatPriceTags() {
    const tagMap = new Map();

    this.seatPriceRecords.forEach(({ tag_name, tag_color }) => {
      const key = `${tag_name}|${tag_color}`;
      if (tagMap.has(key)) {
        tagMap.get(key).count += 1;
      } else {
        tagMap.set(key, {
          tag_name,
          tag_color,
          count: 1,
        });
      }
    });

    return Array.from(tagMap.values());
  }

  getTaggedSeats(item: any): any[] {
    return this.seatPriceRecords.filter(
      ({ tag_name, tag_color }) =>
        item.tag_color == tag_color && item.tag_name == tag_name,
    );
  }

  private parseMixedInput(input: string): number[] {
    const parts = input.split(',').map((p) => p.trim());
    const result = new Set<number>();

    for (const part of parts) {
      if (part.includes('-')) {
        const [startStr, endStr] = part.replace(/\s+/g, '').split('-');
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);

        if (isNaN(start) || isNaN(end) || start <= 0 || end <= 0) {
          throw new Error(`Invalid range: '${part}'`);
        }

        const step = start <= end ? 1 : -1;
        for (let i = start; step > 0 ? i <= end : i >= end; i += step) {
          result.add(i);
        }
      } else {
        const num = parseInt(part, 10);
        if (isNaN(num) || num <= 0) {
          throw new Error(`Invalid number: '${part}'`);
        }
        result.add(num);
      }
    }

    return Array.from(result).sort((a, b) => a - b);
  }

  private getLibraryDiscounts() {
    this.libraryService
      .getLibraryDiscount({ library_id: this.currentLibrary.id })
      .subscribe((res) => {
        this.discounts = res.map((d: any) => {
          return { ...d, is_active: d.is_active ? true : false };
        });
      });
  }

  editDiscount(discount: any) {
    this.selectedDiscount = { ...discount };
    this.discountEditVisible = true;
  }

  saveDiscount() {
    this.loading = true;
    this.libraryService.editLibraryDiscount(this.selectedDiscount).subscribe(
      (res) => {
        this.loading = false;
        this.discountEditVisible = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Discount updated successfully.',
        });
        this.getLibraryDiscounts();
      },
      (err) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update discount.',
        });
      },
    );
  }
}
