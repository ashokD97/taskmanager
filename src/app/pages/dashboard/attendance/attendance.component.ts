import {
  Component,
  ElementRef,
  effect,
  OnInit,
  ViewChild,
  signal,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule } from '@angular/forms';
import { Table, TableModule } from 'primeng/table';
import { BarChartComponent } from '../../../shared/components/bar-chart/bar-chart.component';
import { PanelModule } from 'primeng/panel';
import { AttendanceService } from '../../../shared/services/attendance.service';
import { CommonModule, DatePipe } from '@angular/common';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { DialogModule } from 'primeng/dialog';
import { QRCodeComponent } from 'angularx-qrcode';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
} from 'primeng/autocomplete';
import { LibraryService } from '../../../shared/services/library.service';
import html2canvas from 'html2canvas';
import { TabsModule } from 'primeng/tabs';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { MessageService } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { SeatLayoutComponent } from '../../../shared/components/seat-layout/seat-layout.component';

@Component({
  selector: 'app-attendance',
  imports: [
    CommonModule,
    ButtonModule,
    RouterModule,
    DatePickerModule,
    FormsModule,
    TableModule,
    BarChartComponent,
    PanelModule,
    DatePipe,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    CardModule,
    TagModule,
    LoaderComponent,
    DialogModule,
    QRCodeComponent,
    AutoCompleteModule,
    TabsModule,
    ToggleSwitchModule,
    TooltipModule,
    SeatLayoutComponent,
  ],
  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss',
  providers: [MessageService],
})
export class AttendanceComponent implements OnInit {
  selectedLibrary: any = {};
  date2: Date | undefined = new Date();
  attendanceData: any[] = [];
  hourlyCheckinChartDataset: any = {};
  totalCheckIns = 0;
  uniqueUsers = 0;
  peakCheckIns = 0;
  peakHour = '';
  userData: any = {};
  deviceData: any = {};
  isDeviceOnline = false;
  firstCheckIns: any = {};
  generateDialogVisible = false;
  subscriptions: any[] = [];
  allSubscriptions: any[] = [];
  searchValue = '';
  date = signal(new Date());

  minDate: Date | undefined;
  maxDate: Date | undefined;
  selectedSubscription: any = {};
  qrData = '';
  uniqueUsersData: any[] = [];
  checkInsData: any[] = [];
  restrictedScansData: any[] = [];
  seatsGrid: {
    seatNumber: number;
    occupied: boolean;
    tooltip: string;
  }[] = [];

  loading = false;
  @ViewChild('captureElement', { static: false }) captureElement!: ElementRef;
  @ViewChild('captureWiFiElement', { static: false })
  captureWiFiElement!: ElementRef;
  generateWifiQRDialogVisible = false;
  ssidName = '';
  ssidPassword = '';
  wifiQRData = '';
  strictModeEnabled = false;
  seatsAttendance: any = {};
  checkinsByUser: any = {};
  cols: any[] = [
    { field: 'name', header: 'Name' },
    { field: 'phone', header: 'Phone' },
    { field: 'first', header: 'Check In' },
    { field: 'last', header: 'Check Out (Last)' },
    { field: 'duration', header: 'Duration' },
    { field: 'scanCount', header: 'Scan Count' },
  ];
  @ViewChild('dt3') dt!: Table;
  layoutVisible = false;
  constructor(
    private localstorageService: LocalstorageService,
    private attendanceService: AttendanceService,
    private libraryService: LibraryService,
    private messageService: MessageService,
    private authService: AuthenticationService,
  ) {
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) || {};

    let lastDate = this.date();

    effect(() => {
      if (this.date() !== lastDate) {
        this.date2 = this.date();
        this.getCheckInData();
        lastDate = this.date();
      }
    });
  }

  ngOnInit(): void {
    this.getDeviceStatus();
    this.setMinMaxDates();
    this.getActiveSubscriptions();
  }

  private getActiveSubscriptions() {
    this.libraryService
      .getSubscription(this.selectedLibrary.id, true)
      .subscribe((res) => {
        this.allSubscriptions = res;
        this.subscriptions = res;
      });
  }

  search(event: AutoCompleteCompleteEvent) {
    this.subscriptions = this.allSubscriptions.filter(
      (s: any) =>
        s.customer_name?.toLowerCase().includes(event.query.toLowerCase()) ||
        s.customer_phone?.toLowerCase().includes(event.query.toLowerCase()),
    );
  }

  selectSubscription(subscription: any) {
    this.selectedSubscription = subscription;
    this.qrData = '';
    const data = JSON.stringify({
      u: subscription?.customer_id || '',
      s: subscription?.id || '',
    });
    this.qrData = btoa(data);
  }

  printQR(wifi?: any) {
    html2canvas(
      wifi
        ? this.captureWiFiElement.nativeElement
        : this.captureElement.nativeElement,
    ).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const windowContent = `
        <!DOCTYPE html>
        <html>
        <head><title>Print</title></head>
        <body>
          <img src="${imgData}" style="max-width:100%"/>
          <script>window.print();</script>
        </body>
        </html>`;
      const printWin = window.open('', '', 'width=800,height=600');
      if (printWin) {
        printWin.document.open();
        printWin.document.write(windowContent);
        printWin.document.close();
      }
    });
  }

  downloadQR(wifi?: any) {
    html2canvas(
      wifi
        ? this.captureWiFiElement.nativeElement
        : this.captureElement.nativeElement,
    ).then((canvas) => {
      const link = document.createElement('a');
      link.download = 'capture.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  }

  clearDialogData() {
    this.qrData = '';
    this.selectedSubscription = {};
    this.searchValue = '';
  }

  generateWifiQR() {
    this.wifiQRData = '';
    const data = JSON.stringify({
      ssid: this.ssidName,
      password: this.ssidPassword,
    });
    this.wifiQRData = btoa(data);
  }

  toggleStrictMode(event: any) {
    const payload = {
      deviceId: this.deviceData?.deviceId,
      value: event.checked,
    };
    this.attendanceService.toggleStrictMode(payload).subscribe(
      (res) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Strict Mode ',
          detail: 'Failed to change seat.',
          life: 3000,
        });
      },
      (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Toggle Failed',
          detail: 'Failed to toggle strict mode.',
          life: 3000,
        });
      },
    );
  }

  private checkDeviceOnline(dateStr: string) {
    const givenDate = new Date(dateStr);
    const now = new Date();

    // difference in ms
    const diffMs = now.getTime() - givenDate.getTime();

    // check if more than 5 min (5 * 60 * 1000 ms)
    this.isDeviceOnline = diffMs < 6 * 60 * 1000;
  }

  private getCheckInData() {
    const selectedDate = new Date(this.date());
    // Set to midnight IST
    selectedDate.setHours(0, 0, 0, 0);
    // Add 5.5 hours to convert to IST
    selectedDate.setTime(
      selectedDate.getTime() -
        selectedDate.getTimezoneOffset() * 60000 +
        5.5 * 60 * 60 * 1000,
    );
    const isoDate = selectedDate.toISOString();
    this.loading = true;
    this.seatsAttendance = {};
    this.attendanceService
      .getCheckInData({ libraryId: this.selectedLibrary.id, date: isoDate })
      .subscribe(
        (res: any) => {
          this.loading = false;
          this.totalCheckIns = res.scans.length;
          // const uniqueUsersId = new Set(res.scans.map((e: any) => e.userId));
          this.uniqueUsers = res.userData.length ?? 0;
          const data = this.groupByHourIST(res.scans || []);
          this.hourlyCheckinChartDataset = data;

          // this.getUserData([...uniqueUsersId], isoDate);
          this.attendanceData = res.scans.reverse();
          this.checkInsData = res.scans.filter((s: any) => !s.denied);
          res.userData.forEach((seat: any) => {
            if (seat.library_seat) {
              this.seatsAttendance[seat.library_seat] = [seat];
            }
          });
          res.checkins.forEach((checkin: any) => {
            this.checkinsByUser[checkin.userId] = checkin;
          });
          this.restrictedScansData = (res.scans || []).filter(
            (s: any) => s.denied === true,
          );
          this.filterUserData(res);
          this.attendanceData.forEach((data) => {
            this.firstCheckIns[data.userId] = data.ts;
          });
        },
        (error) => {
          this.loading = false;
        },
      );
  }

  private filterUserData(data: any) {
    this.userData = {};
    data.userData.forEach((d: any) => {
      this.userData[d.customer_id] = d;
    });
    this.attendanceData.forEach((d) => {
      this.userData[d.userId] = { ...this.userData[d.userId], first: d.ts };
    });

    this.checkInsData = this.checkInsData
      .filter((d) => this.userData[d.userId])
      .map((d) => {
        return {
          ...d,
          id: d.userId,
          name: this.userData[d.userId].name,
          phone: this.userData[d.userId].phone,
          seat: this.userData[d.userId].library_seat,
        };
      });

    this.restrictedScansData = this.restrictedScansData.map((d) => {
      const user = this.userData[d.userId];
      return {
        ...d,
        name: user?.name || 'Unknown',
        phone: user?.phone || d.userId || 'N/A',
        reason: d.deniedReason || 'Restricted Access',
      };
    });

    this.attendanceData = Object.keys(this.userData)
      .map((data: any) => {
        return {
          id: data,
          name: this.userData[data].name,
          phone: this.userData[data].phone,
          first: this.checkinsByUser[data]?.first || this.firstCheckIns[data],
          last: this.checkinsByUser[data]?.last,
          duration: this.formatDurationBetween(
            this.checkinsByUser[data]?.first || this.firstCheckIns[data],
            this.checkinsByUser[data]?.last,
          ),
          scanCount: this.checkinsByUser[data]?.scanCount,
          seatNumber:
            this.subscriptions.find((s) => s.customer_id.toString() === data)
              ?.library_seat || '-',
        };
      })
      .sort(
        (a: any, b: any) =>
          new Date(b.first).getTime() - new Date(a.first).getTime(),
      );
    this.buildSeatGrid();
  }

  // private getUserData(userIds: any[], date: string) {
  //   this.userData = {};
  //   this.attendanceService
  //     .getUserData({
  //       userIds,
  //       date: date,
  //       deviceId: this.deviceData?.deviceId,
  //     })
  //     .subscribe((res: any) => {
  //       res.userData?.forEach((element: any) => {
  //         this.userData[element.id] = element;
  //       });
  //       res.checkInData?.forEach((element: any) => {
  //         this.userData[element.userId] = {
  //           ...this.userData[element.userId],
  //           first: element.first,
  //           last: element.last,
  //         };
  //       });
  //       this.checkInsData = this.checkInsData.map((d) => {
  //         return {
  //           ...d,
  //           id: d.userId,
  //           name: this.userData[d.userId].name,
  //           phone: this.userData[d.userId].phone,
  //         };
  //       });
  //       this.attendanceData = Object.keys(this.userData)
  //         .map((data: any) => {
  //           return {
  //             id: data,
  //             name: this.userData[data].name,
  //             phone: this.userData[data].phone,
  //             first: this.userData[data].first || this.firstCheckIns[data],
  //             last: this.userData[data].last,
  //             duration: this.formatDurationBetween(
  //               this.userData[data].first || this.firstCheckIns[data],
  //               this.userData[data].last
  //             ),
  //             seatNumber:
  //               this.subscriptions.find(
  //                 (s) => s.customer_id.toString() === data
  //               )?.library_seat || '-',
  //           };
  //         })
  //         .sort(
  //           (a: any, b: any) =>
  //             new Date(b.first).getTime() - new Date(a.first).getTime()
  //         );
  //       this.buildSeatGrid();
  //     });
  // }

  private formatDurationBetween(start: string, end: string): string {
    if (!start || !end) return '-';

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return '-'; // invalid date string
    }

    let diffMs = Math.abs(endDate.getTime() - startDate.getTime()); // difference in ms

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    diffMs -= hours * 1000 * 60 * 60;

    const minutes = Math.floor(diffMs / (1000 * 60));
    diffMs -= minutes * 1000 * 60;

    const seconds = Math.floor(diffMs / 1000);

    if (hours > 0) {
      return `${hours} hr ${minutes} min`;
    } else if (minutes > 0) {
      return `${minutes} min ${seconds} sec`;
    } else {
      return `${seconds} sec`;
    }
  }

  private formatTime(dateStr?: string): string {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '-' : d.toLocaleTimeString();
  }

  private formatDateIST(dateStr?: string): string {
    if (!dateStr || dateStr === '-') return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '-';

    return date
      .toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })
      .replace(',', '');
  }

  private buildSeatGrid(): void {
    const totalSeats: number = Number(this.selectedLibrary?.seats) || 0;

    const seatToCheckedInUsers: Record<number, any[]> = {};
    this.attendanceData.forEach((entry: any) => {
      if (this.userData[entry.userId]) {
        const seat = Number(this.userData[entry.userId].seat);
        const isSeatValid = !isNaN(seat) && seat > 0;
        const isCurrentlyCheckedIn = !entry?.last;
        if (isSeatValid && isCurrentlyCheckedIn) {
          seatToCheckedInUsers[seat] = seatToCheckedInUsers[seat] || [];
          seatToCheckedInUsers[seat].push(entry);
        }
      }
    });

    const seatToActiveSubs: Record<number, any[]> = {};
    (Object.values(this.userData) || []).forEach((sub: any) => {
      const seat = Number(sub?.library_seat);
      if (!isNaN(seat) && seat > 0) {
        seatToActiveSubs[seat] = seatToActiveSubs[seat] || [];
        seatToActiveSubs[seat].push(sub);
      }
    });

    const buildCombinedTooltip = (users: any[], subs: any[]): string => {
      const checkedInItems = users
        .map(
          (u) =>
            `<div class=\"tt-item\"><div><b>${u.name ?? ''}</b></div><div>${
              u.phone ?? ''
            }</div><div>Check In: ${this.formatTime(
              this.userData[u.customer_id]?.first,
            )}</div></div>`,
        )
        .join('');

      const checkedInIds = new Set(
        users.map((u) => (u.id ?? u.userId ?? '').toString()),
      );
      const notCheckedInSubs = subs.filter(
        (s) => !checkedInIds.has((s.customer_id ?? '').toString()),
      );

      const subsItems = notCheckedInSubs
        .map(
          (s) =>
            `<div class=\"tt-item\"><div><b>${
              s.customer_name ?? ''
            }</b></div><div>${
              s.customer_phone || s.customer_email || ''
            }</div></div>`,
        )
        .join('');

      const sections: string[] = [];
      if (checkedInItems)
        sections.push(`<div class=\"tt-section\">${checkedInItems}</div>`);
      if (subsItems)
        sections.push(`<div class=\"tt-section\">${subsItems}</div>`);
      return sections.length
        ? `<div class=\"tt-wrap\">${sections.join('')}</div>`
        : 'Not Checked In';
    };

    this.seatsGrid = Array.from({ length: totalSeats }, (_, idx) => {
      const seatNo = idx + 1;
      const checkedInUsers = this.seatsAttendance[seatNo] || [];
      const activeSubs = seatToActiveSubs[seatNo] || [];

      const hasCheckedIn = checkedInUsers.length > 0;
      const tooltip = buildCombinedTooltip(checkedInUsers, activeSubs);
      return { seatNumber: seatNo, occupied: hasCheckedIn, tooltip };
    });
  }

  private getDeviceStatus() {
    this.loading = true;
    this.attendanceService.getDeviceStatus(this.selectedLibrary.id).subscribe(
      (res: any) => {
        this.deviceData = res[0] || [];
        this.strictModeEnabled = this.deviceData.strict;
        this.checkDeviceOnline(this.deviceData?.lastSeen);
        this.getCheckInData();
      },
      (error) => {
        this.loading = false;
      },
    );
  }

  private groupByHourIST = (entries: any[]) => {
    // Labels in 12-hour format with am/pm
    const labels = Array.from({ length: 24 }, (_, i) => {
      const hour = i % 12 === 0 ? 12 : i % 12;
      const suffix = i < 12 ? 'am' : 'pm';
      return `${hour}${suffix}`;
    });

    // Init counts with 0
    const data = Array(24).fill(0);
    const x: any = {};
    let count = 0;
    entries.forEach(({ ts, userId }) => {
      if (!x[userId]) {
        count++;
        x[userId] = 0;
      }
      x[userId] += 1;
      const date = new Date(ts);

      // Convert UTC -> IST (+5:30)
      const istDate = new Date(date.getTime());
      const hour = istDate.getHours(); // 0–23 in IST
      data[hour] += 1;
    });
    const index = data.indexOf(Math.max(...data));
    this.peakCheckIns = data[index];
    this.peakHour = this.getHourRange(labels[index]);
    return { labels, data };
  };

  private getHourRange(label: string): string {
    // Extract hour number and suffix (am/pm)
    const match = label.match(/^(\d{1,2})(am|pm)$/i);
    if (!match) throw new Error('Invalid time label');

    let hour = parseInt(match[1], 10);
    let suffix = match[2].toLowerCase();

    // Convert to 24-hour format
    if (suffix === 'pm' && hour !== 12) hour += 12;
    if (suffix === 'am' && hour === 12) hour = 0;

    // Add 1 hour (wrap around 24)
    const nextHour = (hour + 1) % 24;

    // Convert back to 12-hour format with suffix
    const formatHour = (h: number) => {
      const hr = h % 12 === 0 ? 12 : h % 12;
      const suf = h < 12 ? 'am' : 'pm';
      return `${hr}${suf}`;
    };

    return `${label}-${formatHour(nextHour)}`;
  }

  private setMinMaxDates() {
    this.maxDate = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(this.maxDate.getDate() - 29);
    this.minDate = thirtyDaysAgo;
  }

  get isAdmin() {
    return this.authService.isAdmin;
  }

  get exportFilename() {
    const libName = this.selectedLibrary?.name || 'Attendance';
    const dateVal = new Date(this.date());
    const day = dateVal.getDate().toString().padStart(2, '0');
    const month = (dateVal.getMonth() + 1).toString().padStart(2, '0');
    const year = dateVal.getFullYear();
    return `${libName} ${day}-${month}-${year}`;
  }

  exportAll() {
    const oldValue = this.dt.value;
    const formattedData = this.attendanceData.map((item) => {
      return {
        ...item,
        first: this.formatDateIST(item.first),
        last: this.formatDateIST(item.last),
      };
    });
    this.dt.value = formattedData; // Temporarily set formatted data
    this.dt.exportCSV({
      selectionOnly: false,
    });
    this.dt.value = oldValue; // Restore original value if needed
  }

  closeLayout(event: any) {
    this.layoutVisible = false;
  }
}
