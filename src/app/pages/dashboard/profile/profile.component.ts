import { Component, model, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { IftaLabelModule } from 'primeng/iftalabel';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { TextareaModule } from 'primeng/textarea';
import { LibraryService } from '../../../shared/services/library.service';
import {
  ILibraryDetails,
  ITimings,
  IAmenities,
} from '../../../shared/constants/interface';
import { CarouselModule } from 'primeng/carousel';
import { CardModule } from 'primeng/card';
import { FieldsetModule } from 'primeng/fieldset';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { DataViewModule } from 'primeng/dataview';
import { DividerModule } from 'primeng/divider';
import { SplitButton } from 'primeng/splitbutton';
import { MenuItem } from 'primeng/api';
import { Chip } from 'primeng/chip';
import { BadgeModule } from 'primeng/badge';
import { DatePicker } from 'primeng/datepicker';
import { Dialog } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { RatingModule } from 'primeng/rating';
import { AvatarModule } from 'primeng/avatar';
import { ProgressBarModule } from 'primeng/progressbar';
import { PaginatorModule } from 'primeng/paginator';
import { FloatLabelModule } from 'primeng/floatlabel';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { PermissionService } from '../../../shared/services/permission.service';
import { ReviewService } from '../../../shared/services/review.service';

@Component({
  selector: 'app-profile',
  imports: [
    CommonModule,
    ButtonModule,
    PanelModule,
    IftaLabelModule,
    InputTextModule,
    FormsModule,
    TextareaModule,
    CarouselModule,
    CardModule,
    FieldsetModule,
    ScrollPanelModule,
    DataViewModule,
    DividerModule,
    Chip,
    BadgeModule,
    DatePicker,
    Dialog,
    FloatLabelModule,
    RatingModule,
    AvatarModule,
    ProgressBarModule,
    PaginatorModule,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  providers: [MessageService],
})
export class ProfileComponent {
  timings: ITimings[] = [];
  selectedLibrary: any;
  libraryDetails!: ILibraryDetails;
  libraryStartTime!: string;
  libraryEndTime!: string;
  slotStartTime!: string;
  slotEndTime!: string;
  products: any[] = [];
  slots: {
    timeRange: string;
    prices: { key: string; value: number }[];
    id: number;
  }[] = [];
  slotsData: {
    timeRange: string;
    prices: { key: string; value: number }[];
  }[] = [];
  amenities!: IAmenities[];
  // fieldsDisabled: { [key: string]: any } = {
  //   global: false,
  //   description: false,
  //   address: false,
  //   city: false,
  //   state: false,
  //   pincode: false,
  //   timings: false,
  //   slots: {},
  //   amenities: false,
  //   faqs: false,
  // };
  visible: boolean = false;
  newAmenitiesIcon: string = '';
  newAmenitiesName: string = '';

  // Modal state for editing details
  editModalVisible: boolean = false;
  editModalField: string = '';
  editModalOldValue: any = null;
  editModalNewValue: any = null;

  reviews: any[] = [];
  averageRating: number = 0;
  totalReviews: number = 0;
  ratingDistribution: { stars: number; count: number; percentage: number }[] =
    [];
  first: number = 0;
  rows: number = 5;

  constructor(
    private localstorageService: LocalstorageService,
    private libraryService: LibraryService,
    private messageService: MessageService,
    private authService: AuthenticationService,
    private reviewService: ReviewService,
  ) {
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT) || {};
  }

  ngOnInit() {
    this.libraryService
      .getLibraryDetails(this.selectedLibrary?.entityId)
      .subscribe((res) => {
        this.libraryDetails = res[0] || {};
        this.amenities = res[0]?.amenities;

        this.addTimings(res);
        this.createPricingDetails();
        // this.disableSlots();
      });

    this.libraryService
      .getLibraryImages(this.selectedLibrary?.entityId)
      .subscribe((products) => {
        this.products = products;
      });

    this.getReviews();
  }

  addTimings(res: ILibraryDetails[]) {
    if (this.libraryDetails.price_month) {
      this.libraryStartTime = this.formatTime(
        new Date(res[0]?.timings[0]?.open_time),
      );
      this.libraryEndTime = this.formatTime(
        new Date(res[0]?.timings[0]?.close_time),
      );
      this.slotStartTime = this.formatTime(
        new Date(`1970-01-01T${res[0]?.slots[1]?.slot_start || '08:00:00'}`),
      );
      this.slotEndTime = this.formatTime(
        new Date(`1970-01-01T${res[0]?.slots[1]?.slot_end || '08:00:00'}`),
      );
    }
  }

  formatTime = (date: Date) => {
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', date);
      return 'Invalid Time';
    }

    let hours = date.getHours();
    const minutes = ('0' + date.getMinutes()).slice(-2),
      ampm = hours >= 12 ? 'pm' : 'am';

    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  createPricingDetails() {
    this.slots = this.libraryDetails?.slots.map((slot) => {
      const prices = slot.prices || {};
      const formattedPrices = Object.entries(prices).map(([key, value]) => ({
        key: key.replace('price_', '').replace(/_/g, ' ').toUpperCase(), // e.g., "price_month" → "MONTH"
        value,
      }));

      return {
        timeRange: `${this.formatTime(
          new Date(`1970-01-01T${slot.slot_start}`),
        )} - ${this.formatTime(new Date(`1970-01-01T${slot.slot_end}`))}`,
        prices: formattedPrices,
        id: slot.slot_id,
      };
    });
  }

  // disableSlots() {
  //   this.libraryDetails[0].slots.forEach((slot) => {
  //     this.fieldsDisabled['slots'][slot?.slot_id] = false;
  //   });
  // }

  private toTimeStringFromDate(date: Date): string {
    if (!(date instanceof Date) || isNaN(date.getTime())) return '';
    let hours = date.getHours();
    const minutes = ('0' + date.getMinutes()).slice(-2);
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  }

  private parseTimeStringToDate(value: string): Date | null {
    if (!value) return null;
    const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const ampm = match[3].toLowerCase();
    if (ampm === 'pm' && hours < 12) hours += 12;
    if (ampm === 'am' && hours === 12) hours = 0;
    const d = new Date();
    d.setHours(hours, minutes, 0, 0);
    return d;
  }

  editDetails() {
    // Open modal for all editable fields at once
    // Prepare a copy of all editable fields
    this.editModalField = 'all';
    this.editModalOldValue = {
      description: (this.libraryDetails as any)['description'],
      address: (this.libraryDetails as any)['address'],
      city: (this.libraryDetails as any)['city'],
      state: (this.libraryDetails as any)['state'],
      pincode: (this.libraryDetails as any)['pincode'],
      libraryStartTime: this.libraryStartTime,
      libraryEndTime: this.libraryEndTime,
    };
    this.editModalNewValue = {
      ...this.editModalOldValue,
      libraryStartTimeDate: this.parseTimeStringToDate(this.libraryStartTime),
      libraryEndTimeDate: this.parseTimeStringToDate(this.libraryEndTime),
    };
    this.editModalVisible = true;
  }

  enableEdit(field: string, id: number | string) {
    // Open modal for editable fields
    const modalFields = [
      'description',
      'address',
      'city',
      'state',
      'pincode',
      'timings',
    ];
    if (modalFields.includes(field)) {
      this.editModalField = field;
      if (field === 'timings') {
        this.editModalOldValue = {
          libraryStartTime: this.libraryStartTime,
          libraryEndTime: this.libraryEndTime,
        };
        this.editModalNewValue = {
          ...this.editModalOldValue,
          libraryStartTimeDate: this.parseTimeStringToDate(
            this.libraryStartTime,
          ),
          libraryEndTimeDate: this.parseTimeStringToDate(this.libraryEndTime),
        };
      } else {
        // Fix: Use type assertion to avoid TS error
        this.editModalOldValue = (this.libraryDetails as any)[field];
        this.editModalNewValue = this.editModalOldValue;
      }
      this.editModalVisible = true;
      return;
    }

    // if (field === 'slots' && id !== undefined && id !== 0) {
    //   if (
    //     !this.fieldsDisabled['slots'] ||
    //     typeof this.fieldsDisabled['slots'] !== 'object'
    //   ) {
    //     this.fieldsDisabled['slots'] = {};
    //   }
    //   this.fieldsDisabled['slots'][id] = true;
    //   return;
    // }

    // this.fieldsDisabled[field] = true;
  }

  cancelEdit(field: string, id: number | string) {
    // if (field === 'slots' && id !== undefined && id !== 0) {
    //   if (
    //     !this.fieldsDisabled['slots'] ||
    //     typeof this.fieldsDisabled['slots'] !== 'object'
    //   ) {
    //     this.fieldsDisabled['slots'] = {};
    //   }
    //   this.fieldsDisabled['slots'][id] = false;
    //   return;
    // }
    // this.fieldsDisabled[field] = false;
  }

  openAmeanitiesModel() {
    this.visible = true;
  }

  addAmeanities() {
    this.libraryDetails.amenities.push({
      name: this.newAmenitiesName,
      slug: this.newAmenitiesIcon,
    });
    this.visible = false;
    this.saveChanges('amenities', 0);
  }

  onModalCancel() {
    this.editModalVisible = false;
    this.editModalField = '';
    this.editModalOldValue = null;
    this.editModalNewValue = null;
  }

  onModalSave() {
    const field = this.editModalField;
    let changed: any = {};

    // If datepicker values are present, sync back to string fields
    if (this.editModalNewValue && this.editModalNewValue.libraryStartTimeDate) {
      this.editModalNewValue.libraryStartTime = this.toTimeStringFromDate(
        this.editModalNewValue.libraryStartTimeDate,
      );
    }
    if (this.editModalNewValue && this.editModalNewValue.libraryEndTimeDate) {
      this.editModalNewValue.libraryEndTime = this.toTimeStringFromDate(
        this.editModalNewValue.libraryEndTimeDate,
      );
    }

    if (field === 'all') {
      // Compare all editable fields
      const keys = ['description', 'address', 'city', 'state', 'pincode'];
      keys.forEach((k) => {
        if (this.editModalNewValue[k] !== this.editModalOldValue[k]) {
          changed[k] = this.editModalNewValue[k];
        }
      });
      if (
        this.editModalNewValue.libraryStartTime !==
          this.editModalOldValue.libraryStartTime ||
        this.editModalNewValue.libraryEndTime !==
          this.editModalOldValue.libraryEndTime
      ) {
        changed['timings'] = {
          open_time: this.editModalNewValue.libraryStartTime,
          close_time: this.editModalNewValue.libraryEndTime,
        };
      }
    } else if (field === 'timings') {
      // Compare start/end time
      if (
        this.editModalNewValue.libraryStartTime !== this.libraryStartTime ||
        this.editModalNewValue.libraryEndTime !== this.libraryEndTime
      ) {
        changed['timings'] = {
          open_time: this.editModalNewValue.libraryStartTime,
          close_time: this.editModalNewValue.libraryEndTime,
        };
      }
    } else {
      // Fix: Use type assertion to avoid TS error
      if (this.editModalNewValue !== this.editModalOldValue) {
        changed[field] = this.editModalNewValue;
      }
    }
    if (Object.keys(changed).length > 0) {
      const changedKeys = Object.keys(changed);
      const payloadList = changedKeys.map((key) => ({
        field: key,
        value: changed[key],
        libraryId: this.selectedLibrary?.entityId,
      }));

      const payload = payloadList.length === 1 ? payloadList : payloadList;

      this.libraryService.updateLibraryDetails(payload).subscribe(() => {
        // Update local value only after successful save
        if (field === 'all' || field === 'timings') {
          if (changed['timings']) {
            this.libraryStartTime = this.editModalNewValue.libraryStartTime;
            this.libraryEndTime = this.editModalNewValue.libraryEndTime;
          }
          if (field === 'all') {
            ['description', 'address', 'city', 'state', 'pincode'].forEach(
              (k) => {
                if (changed[k] !== undefined) {
                  (this.libraryDetails as any)[k] = this.editModalNewValue[k];
                }
              },
            );
          }
        } else {
          (this.libraryDetails as any)[field] = this.editModalNewValue;
        }
        this.onModalCancel();
      });
      return;
    }
    // Nothing changed; just close modal
    this.onModalCancel();
  }

  saveChanges(field: string, id: number | string, item?: any) {
    // if (field === 'slots' && id !== undefined && id !== 0) {
    //   if (
    //     !this.fieldsDisabled['slots'] ||
    //     typeof this.fieldsDisabled['slots'] !== 'object'
    //   ) {
    //     this.fieldsDisabled['slots'] = {};
    //   }
    //   this.fieldsDisabled['slots'][id] = false;

    //   const pricesArray: IPriceItem[] = item.prices || [];
    //   const pricesObj = pricesArray.reduce<Record<string, number | string>>(
    //     (acc, price) => {
    //       const objKey = 'price_' + price.key.toLowerCase().replace(/ /g, '_');
    //       acc[objKey] = price.value;
    //       return acc;
    //     },
    //     {}
    //   ); // e.g., "MONTH" →  "price_month"

    //   const reversedSlot = {
    //     ...item,
    //     prices: pricesObj,
    //   };

    //   const details = {
    //     field: field,
    //     value: reversedSlot,
    //     libraryId: this.selectedLibrary?.id,
    //   };
    //   this.libraryService
    //     .updateLibraryDetails(details)
    //     .subscribe((response) => {
    //       // this.messageService.add({
    //       //   severity: 'success',
    //       //   summary: 'Details Updated',
    //       //   detail: 'Details Updated',
    //       //   life: 3000,
    //       // });
    //     });
    // } else {
    // this.fieldsDisabled[field] = false;

    const updatedFieldValue = (this.libraryDetails as any)[field];
    const details = {
      field: field,
      value: updatedFieldValue,
      libraryId: this.selectedLibrary?.entityId,
    };
    this.libraryService.updateLibraryDetails(details).subscribe((response) => {
      this.newAmenitiesIcon = '';
      this.newAmenitiesName = '';
    });
    // }
  }

  get isAdmin() {
    return this.authService.isAdmin;
  }

  private getReviews() {
    this.reviewService
      .getLibraryReviews(this.selectedLibrary?.entityId)
      .subscribe((res) => {
        this.reviews = res || [];
        this.calculateRatingSummary();
      });
  }

  private calculateRatingSummary() {
    this.totalReviews = this.reviews.length;
    if (this.totalReviews === 0) {
      this.averageRating = 0;
      this.ratingDistribution = [5, 4, 3, 2, 1].map((stars) => ({
        stars,
        count: 0,
        percentage: 0,
      }));
      return;
    }

    const sum = this.reviews.reduce(
      (acc, review) => acc + (parseFloat(review.rating) || 0),
      0,
    );
    this.averageRating = Number((sum / this.totalReviews).toFixed(1));

    const distribution = [5, 4, 3, 2, 1].map((stars) => {
      const count = this.reviews.filter(
        (review) => Math.round(parseFloat(review.rating)) === stars,
      ).length;
      return {
        stars,
        count,
        percentage: Math.round((count / this.totalReviews) * 100),
      };
    });
    this.ratingDistribution = distribution;
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  onPageChange(event: any) {
    this.first = event.first;
    this.rows = event.rows;
  }

  get paginatedReviews() {
    return this.reviews.slice(this.first, this.first + this.rows);
  }
}
