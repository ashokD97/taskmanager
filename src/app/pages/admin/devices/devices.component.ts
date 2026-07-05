import { Component, OnInit } from '@angular/core';
import { PaginatorState } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { DeviceService } from '../../../shared/services/device.service';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { FloatLabelModule } from 'primeng/floatlabel';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
} from 'primeng/autocomplete';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CommonModule, DatePipe } from '@angular/common';
@Component({
  selector: 'app-devices',
  imports: [
    TableModule,
    PaginatorModule,
    SelectButtonModule,
    FormsModule,
    InputIcon,
    IconField,
    InputTextModule,
    DialogModule,
    ButtonModule,
    DatePickerModule,
    FloatLabelModule,
    AutoCompleteModule,
    RadioButtonModule,
    DatePipe,
    CommonModule,
  ],
  templateUrl: './devices.component.html',
  styleUrl: './devices.component.scss',
})
export class DevicesComponent implements OnInit {
  devices: any[] = [];
  filteredDevices: any[] = [];
  first: number = 0;
  rows: number = 20;
  statusFilter: 'active' | 'inactive' | 'maintenance' = 'active';
  statusOptions: any[] = [
    { label: 'InActive', value: 'inactive' },
    { label: 'Active', value: 'active' },
    { label: 'Maintenance', value: 'maintenance' },
  ];
  searchValue = '';
  addEditVisible = false;
  deviceId = '';
  deviceInstallDate: Date | undefined;
  libraries: any[] = [];
  selectedLibrary!: any;
  currentLibrary: any = {};
  deviceModel = '';
  placeCategory = '';
  deviceStatus = 'active';
  isEdit = false;
  constructor(
    private deviceService: DeviceService,
    private notificationsService: NotificationsService
  ) {}

  ngOnInit() {
    this.getDevices();
  }

  searchLibraries(event: AutoCompleteCompleteEvent) {
    this.notificationsService
      .searchLibraries(event.query, true)
      .subscribe((res: any) => {
        this.libraries = res;
      });
  }

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
    this.devices = this.filteredDevices.slice(
      this.first,
      this.first + this.rows
    );
  }

  getDevices() {
    const query = { status: 'active' };
    this.deviceService.getDevices(query).subscribe((res: any) => {
      this.devices = res.devices;
      this.filterDevices();
    });
  }

  filterDevices() {
    this.filteredDevices = this.devices
      .map((device: any) => {
        const formattedLastSeen = this.formatLastSeenIST(device.lastSeen);
        return {
          ...device,
          lastSeen: formattedLastSeen,
          colorCode:
            formattedLastSeen == 'Offline'
              ? 'bg-primary-50'
              : formattedLastSeen == 'Online'
              ? 'bg-green-100'
              : 'bg-red-200',
        };
      });
  }

  searchDevices(event: any) {}

  showDialog(edit?: boolean) {
    this.isEdit = edit || false;
    if (!edit) {
      this.resetDeviceModal();
    }
    this.addEditVisible = true;
  }

  onLibrarySelect() {
    this.currentLibrary = this.selectedLibrary;
  }

  addDevice() {
    const payload = {
      deviceId: this.deviceId,
      name: this.currentLibrary.title,
      deviceModel: this.deviceModel,
      placeId: this.currentLibrary.id,
      status: this.deviceStatus,
      installedAt: this.deviceInstallDate,
      placeCategory: this.placeCategory,
    };
    this.deviceService.addDevice(payload).subscribe((res) => {
      this.addEditVisible = false;
      this.resetDeviceModal();
    });
  }

  formatLastSeenIST(lastSeenStr: string): string {
    if (!lastSeenStr) {
      return 'Offline';
    }
    const now = new Date();
    const lastSeen = new Date(lastSeenStr);

    // Convert both to IST by adding 5 hours 30 minutes
    const IST_OFFSET_MINUTES = 330;
    const nowIST = new Date(now.getTime() + IST_OFFSET_MINUTES * 60 * 1000);
    const lastSeenIST = new Date(
      lastSeen.getTime() + IST_OFFSET_MINUTES * 60 * 1000
    );

    const diffMs = Math.abs(nowIST.getTime() - lastSeenIST.getTime());
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 5) {
      return 'Online';
    }

    if (diffHours < 24) {
      const mins = diffMins % 60;
      return `${diffHours}h ${mins}m ago`;
    }

    // More than 24 hours → format in IST
    const day = String(lastSeenIST.getDate()).padStart(2, '0');
    const month = String(lastSeenIST.getMonth() + 1).padStart(2, '0');
    const year = lastSeenIST.getFullYear();
    const hours = String(lastSeenIST.getHours()).padStart(2, '0');
    const minutes = String(lastSeenIST.getMinutes()).padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }

  editDevice(device: any) {
    console.log(device);
    this.currentLibrary = {
      id: device.placeId,
      title: device.name,
    };
    this.selectedLibrary = {
      id: device.placeId,
      title: device.name,
    };
    this.deviceInstallDate = new Date(device.installedAt);
    this.placeCategory = device.placeCategory;
    this.deviceModel = device.deviceModel;
    this.deviceStatus = device.status;
    this.deviceId = device.deviceId;
    this.showDialog(true);
  }

  resetDeviceModal() {
    this.currentLibrary = {};
    this.selectedLibrary = '';
    this.deviceId = '';
    this.deviceModel = '';
    this.placeCategory = '';
    this.deviceStatus = '';
  }
}
