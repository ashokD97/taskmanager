import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { LibraryService } from '../../../shared/services/library.service';
import { AttendanceService } from '../../../shared/services/attendance.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';

import { SharedModule } from 'primeng/api';

interface Feature {
  id: string;
  label: string;
  icon: string;
  description: string;
  enabled: boolean;
  color: string;
  bg: string;
  hasSettings?: boolean;
  category: string;
}

interface FeatureCategory {
  id: string;
  label: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-manage-features',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ToggleSwitchModule,
    ToastModule,
    DialogModule,
    InputNumberModule,
    ButtonModule,
    SharedModule,
  ],
  templateUrl: './manage-features.component.html',
  styleUrl: './manage-features.component.scss',
  providers: [MessageService],
})
export class ManageFeaturesComponent implements OnInit {
  selectedLibrary: any = {};
  deviceData: any = {};
  loading = false;

  // Print Modal State
  showPrintSettingsModal = false;
  bwRate = 0;
  colorRate = 0;
  tempPrintEnabled = false;

  categories: FeatureCategory[] = [
    {
      id: 'print',
      label: 'Print Services',
      description: 'Manage print workflows and pricing',
      icon: 'pi pi-print',
    },
    {
      id: 'attendance',
      label: 'Attendance Control',
      description: 'Configure hardware and entry rules',
      icon: 'pi pi-id-card',
    },
    {
      id: 'app',
      label: 'Mobile App Config',
      description: 'Control member experience on the app',
      icon: 'pi pi-mobile',
    },
  ];

  get enabledFeaturesCount(): string {
    const count = this.features.filter((f) => f.enabled).length;
    return count < 10 ? `0${count}` : `${count}`;
  }

  get groupedFeatures() {
    return this.categories.map((cat) => ({
      ...cat,
      items: this.features.filter((f) => f.category === cat.id),
    }));
  }

  features: Feature[] = [
    {
      id: 'print_settings',
      label: 'Print Settings',
      icon: 'pi pi-print',
      description:
        'Enable or disable the global printing service for your venue.',
      enabled: false,
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.1)',
      hasSettings: true,
      category: 'print',
    },
    {
      id: 'strict_mode',
      label: 'Strict Enforcement',
      icon: 'pi pi-shield',
      description: 'Require active seat bookings for entry validation.',
      enabled: false,
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.1)',
      category: 'attendance',
    },
    {
      id: 'app_booking',
      label: 'App Booking',
      icon: 'pi pi-mobile',
      description: 'Allow members to book seats directly via the mobile app.',
      enabled: false,
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.1)',
      category: 'app',
    },
    {
      id: 'chat_owner',
      label: 'Chat with Owner',
      icon: 'pi pi-comments',
      description: 'Enable direct messaging between members and venue owners.',
      enabled: false,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.1)',
      category: 'app',
    },
    {
      id: 'seat_change',
      label: 'Seat Change',
      icon: 'pi pi-sync',
      description:
        'Allow members to request or perform seat changes via the app.',
      enabled: false,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.1)',
      category: 'app',
    },
  ];

  constructor(
    private libraryService: LibraryService,
    private attendanceService: AttendanceService,
    private localstorageService: LocalstorageService,
    private messageService: MessageService,
  ) {
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) || {};
  }

  ngOnInit(): void {
    this.loadInitialStates();
  }

  private loadInitialStates() {
    if (!this.selectedLibrary.id) return;

    if (this.selectedLibrary.booking_enabled) {
      const app_booking = this.features.find((f) => f.id === 'app_booking');
      if (app_booking) {
        app_booking.enabled = true;
      }
    }
    if (this.selectedLibrary.chat_with_owner) {
      const chat_owner = this.features.find((f) => f.id === 'chat_owner');
      if (chat_owner) {
        chat_owner.enabled = true;
      }
    }
    if (this.selectedLibrary.change_seat) {
      const seat_change = this.features.find((f) => f.id === 'seat_change');
      if (seat_change) {
        seat_change.enabled = true;
      }
    }

    this.loading = true;

    // Load Print Settings
    this.libraryService.getPrintSettings(this.selectedLibrary.id).subscribe({
      next: (res) => {
        const printFeature = this.features.find(
          (f) => f.id === 'print_settings',
        );
        if (printFeature) {
          printFeature.enabled = res.status ? true : false;
          this.bwRate = res.price_bw || 0;
          this.colorRate = res.price_cl || 0;
        }
      },
    });

    // Load Strict Mode from Device Status
    this.attendanceService.getDeviceStatus(this.selectedLibrary.id).subscribe({
      next: (res: any) => {
        this.deviceData = res[0] || {};
        const strictFeature = this.features.find((f) => f.id === 'strict_mode');
        if (strictFeature) {
          strictFeature.enabled = this.deviceData.strict;
        }
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  toggleFeature(feature: Feature) {
    if (feature.id === 'print_settings') {
      this.updatePrintStatus(feature);
    } else if (feature.id === 'strict_mode') {
      this.updateStrictMode(feature);
    } else {
      const payload = {
        library_id: this.selectedLibrary.id,
        app_booking:
          feature.id == 'app_booking'
            ? feature.enabled
            : this.selectedLibrary.booking_enabled,
        chat_with_owner:
          feature.id == 'chat_owner'
            ? feature.enabled
            : this.selectedLibrary.chat_with_owner,
        seat_change:
          feature.id == 'seat_change'
            ? feature.enabled
            : this.selectedLibrary.change_seat,
      };
      this.libraryService.editLibraryConfig(payload).subscribe((res) => {
        this.messageService.add({
          severity: 'info',
          summary: 'Feature Updated',
          detail: `${feature.label} is now ${feature.enabled ? 'enabled' : 'disabled'}.`,
          life: 3000,
        });

        this.updateLocalStorage(feature);
      });
    }
  }

  private updateLocalStorage(feature: Feature) {
    this.selectedLibrary.booking_enabled =
      feature.id == 'app_booking'
        ? feature.enabled
        : this.selectedLibrary.booking_enabled;
    this.selectedLibrary.chat_with_owner =
      feature.id == 'chat_owner'
        ? feature.enabled
        : this.selectedLibrary.chat_with_owner;
    this.selectedLibrary.change_seat =
      feature.id == 'seat_change'
        ? feature.enabled
        : this.selectedLibrary.change_seat;
    this.localstorageService.setItem(
      LSCONST.SELECTED_LIB,
      this.selectedLibrary,
    );
    let accounts: any[] =
      this.localstorageService.getItem(LSCONST.ACCOUNTS) || [];
    const updatedAccounts = accounts.map((item) =>
      item.id === this.selectedLibrary.id ? this.selectedLibrary : item,
    );
    this.localstorageService.setItem(LSCONST.ACCOUNTS, updatedAccounts);
  }

  openSettings(feature: Feature) {
    if (feature.id === 'print_settings') {
      this.tempPrintEnabled = feature.enabled;
      this.showPrintSettingsModal = true;
    }
  }

  savePrintSettings() {
    const payload = {
      libraryId: this.selectedLibrary.id,
      is_print_service_enabled: this.tempPrintEnabled,
      bw_print_rate: this.bwRate,
      color_print_rate: this.colorRate,
    };

    this.libraryService.updatePrintSettings(payload).subscribe({
      next: () => {
        const printFeature = this.features.find(
          (f) => f.id === 'print_settings',
        );
        if (printFeature) {
          printFeature.enabled = this.tempPrintEnabled;
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Settings Updated',
          detail: 'Print configuration saved successfully.',
          life: 3000,
        });
        this.showPrintSettingsModal = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Update Failed',
          detail: 'Failed to update print settings.',
          life: 3000,
        });
      },
    });
  }

  private updatePrintStatus(feature: Feature) {
    const payload = {
      libraryId: this.selectedLibrary.id,
      is_print_service_enabled: feature.enabled,
      bw_print_rate: this.bwRate,
      color_print_rate: this.colorRate,
    };

    this.libraryService.updatePrintSettings(payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Status Updated',
          detail: `Print Service ${feature.enabled ? 'enabled' : 'disabled'} successfully.`,
          life: 3000,
        });
      },
      error: () => {
        feature.enabled = !feature.enabled; // Rollback
        this.messageService.add({
          severity: 'error',
          summary: 'Update Failed',
          detail: 'Failed to update print settings.',
          life: 3000,
        });
      },
    });
  }

  private updateStrictMode(feature: Feature) {
    const payload = {
      deviceId: this.deviceData?.deviceId,
      value: feature.enabled,
    };

    if (!payload.deviceId) {
      this.messageService.add({
        severity: 'warn',
        summary: 'No Device Found',
        detail: 'Hardware device is required for strict mode.',
        life: 3000,
      });
      feature.enabled = !feature.enabled; // Rollback
      return;
    }

    this.attendanceService.toggleStrictMode(payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Settings Updated',
          detail: `Strict Mode ${feature.enabled ? 'enabled' : 'disabled'} successfully.`,
          life: 3000,
        });
      },
      error: () => {
        feature.enabled = !feature.enabled; // Rollback
        this.messageService.add({
          severity: 'error',
          summary: 'Update Failed',
          detail: 'Failed to toggle strict mode.',
          life: 3000,
        });
      },
    });
  }
}
