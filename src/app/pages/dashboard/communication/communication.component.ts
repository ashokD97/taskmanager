import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Textarea } from 'primeng/inputtextarea';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { LibraryService } from '../../../shared/services/library.service';

@Component({
  selector: 'app-communication',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    Textarea,
    SelectModule,
    MultiSelectModule,
    SelectButtonModule,
    TableModule,
    TabsModule,
    CardModule,
    ToastModule,
    TagModule,
    TooltipModule,
    ToggleSwitchModule,
    DialogModule,
    IconFieldModule,
    InputIconModule,
  ],
  providers: [MessageService],
  templateUrl: './communication.component.html',
  styleUrl: './communication.component.scss',
})
export class CommunicationComponent implements OnInit {
  notificationForm: FormGroup;
  notificationLogs: any[] = [];
  recipientList: any[] = [];
  loading: boolean = false;
  students: any[] = [];
  activeStudents: any[] = [];
  inactiveStudents: any[] = [];
  selectedLibrary: any;
  selectedTemplate: any = {};
  displayRecipientsModal: boolean = false;
  selectedRecipients: any[] = [];
  recipientSearchQuery: string = '';

  getFilteredRecipients() {
    if (!this.recipientSearchQuery) return this.recipientList;
    const query = this.recipientSearchQuery.toLowerCase();
    return this.recipientList.filter((r) =>
      r.label.toLowerCase().includes(query),
    );
  }

  platforms = [
    {
      label: 'App Banner',
      value: 'app-banner',
      icon: 'pi pi-image',
      disabled: false,
    },
    {
      label: 'WhatsApp',
      value: 'whatsapp',
      icon: 'pi pi-whatsapp',
      disabled: true,
    },
    { label: 'Push Notify', value: 'push', icon: 'pi pi-bell', disabled: true },
  ];

  audiences = [
    { label: 'All Active Students', value: 'active' },
    { label: 'Inactive Students', value: 'inactive' },
    { label: 'Targeted Students', value: 'specific' },
  ];

  templates: any[] = [];

  constructor(
    private fb: FormBuilder,
    private notificationsService: NotificationsService,
    private libraryService: LibraryService,
    private messageService: MessageService,
    private localstorageService: LocalstorageService,
  ) {
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) || {};

    this.notificationForm = this.fb.group({
      platform: ['app-banner', Validators.required],
      audience: ['active', Validators.required],
      specificStudents: [[]],
      template: ['', Validators.required],
      title: ['', Validators.required],
      message: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadMembersData();
    this.loadLogs();
    this.loadTemplates();

    this.notificationForm.get('template')?.valueChanges.subscribe((val) => {
      this.applyTemplate(val);
    });

    this.notificationForm.get('audience')?.valueChanges.subscribe((value) => {
      if (value === 'specific') {
        this.notificationForm
          .get('specificStudents')
          ?.setValidators(Validators.required);
      } else {
        this.notificationForm.get('specificStudents')?.clearValidators();
      }
      this.notificationForm.get('specificStudents')?.updateValueAndValidity();
      this.updateRecipients();
    });

    this.notificationForm
      .get('specificStudents')
      ?.valueChanges.subscribe(() => {
        this.updateRecipients();
      });
  }

  selectPlatform(platform: string) {
    const p = this.platforms.find((p) => p.value === platform);
    if (p?.disabled) return;

    this.notificationForm.get('platform')?.setValue(platform);
    this.notificationForm.get('template')?.setValue(''); // Reset template on platform change
    const audience = this.notificationForm.get('audience')?.value;

    // Reset audience if invalid
    if (platform !== 'whatsapp' && audience === 'inactive') {
      this.notificationForm.get('audience')?.setValue('active');
    }

    // Filter specific students if invalid for platform
    if (platform !== 'whatsapp' && audience === 'specific') {
      const currentSelection =
        this.notificationForm.get('specificStudents')?.value || [];
      const activeIds = this.activeStudents.map((s) => s.value);
      const filteredSelection = currentSelection.filter((id: string) =>
        activeIds.includes(id),
      );
      this.notificationForm
        .get('specificStudents')
        ?.setValue(filteredSelection);
    }

    this.updateRecipients();
  }

  getAvailableAudiences() {
    const platform = this.notificationForm.get('platform')?.value;
    if (platform === 'whatsapp') {
      return this.audiences;
    }
    return this.audiences.filter((a) => a.value !== 'inactive');
  }

  getAvailableStudents() {
    const platform = this.notificationForm.get('platform')?.value;
    if (platform === 'whatsapp') {
      return this.students;
    }
    return this.activeStudents;
  }

  getFilteredTemplates() {
    const platform = this.notificationForm.get('platform')?.value;
    return this.templates.filter((t) => t.templateType === platform);
  }

  loadMembersData() {
    if (!this.selectedLibrary?.id && !this.selectedLibrary?._id) return;

    this.loading = true;
    const libId = this.selectedLibrary.id || this.selectedLibrary._id;
    this.libraryService.getSubscription(libId, false).subscribe({
      next: (res: any[]) => {
        const memberMap = new Map<string, any>();
        res.forEach((sub) => {
          const customerId = sub.customer_id;
          if (!memberMap.has(customerId)) {
            memberMap.set(customerId, {
              label: sub.customer_name + ' (' + sub.customer_phone + ')',
              value: sub.customer_id,
              isActive: false,
            });
          }
          if (sub.is_active) {
            memberMap.get(customerId).isActive = true;
          }
        });

        const allMembers = Array.from(memberMap.values());
        this.students = allMembers;
        this.activeStudents = allMembers.filter((m) => m.isActive);
        this.inactiveStudents = allMembers.filter((m) => !m.isActive);

        this.updateRecipients();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        // Fallback mock
        this.students = [
          {
            label: 'Mock Student (9999999999)',
            value: 'mock1',
            isActive: true,
          },
        ];
        this.activeStudents = this.students;
        this.updateRecipients();
      },
    });
  }

  loadTemplates() {
    this.notificationsService.getTemplates().subscribe({
      next: (res: any) => {
        this.templates = res.templates?.map((t: any) => ({
          label: t.type + ' - ' + t.subType,
          value: t.id || t.value || t._id,
          title: t.header,
          message: t.messageContent,
          type: t.type,
          templateType: t.templateType,
        }));
        this.getFilteredTemplates();
      },
      error: () => {
        // Fallback mock data
        this.templates = [
          {
            label: '🎉 Birthday Wish',
            value: 'birthday',
            title: 'Happy Birthday! 🎂',
            message:
              'Dear {name}, wishing you a fantastic birthday from BMS! Enjoy your day.',
            type: 'app-banner',
          },
          {
            label: '⌛ Membership Expiry',
            value: 'expiry',
            title: 'Membership Expiring Soon ⚠️',
            message:
              'Hi {name}, your membership expires on {date}. Renew now to avoid interruption.',
            type: 'app-banner',
          },
          {
            label: '🔄 Plan Renewal',
            value: 'renewal',
            title: 'Membership Renewed ✅',
            message:
              'Hello {name}, your library membership has been successfully renewed until {date}.',
            type: 'push',
          },
          {
            label: '📅 Holiday Notice',
            value: 'holiday',
            title: 'Holiday Announcement 📅',
            message:
              'Please note the library will be closed on {date} for {holiday}.',
            type: 'whatsapp',
          },
        ];
      },
    });
  }

  loadLogs() {
    this.loading = true;
    this.notificationsService
      .partnerNotificationLogs(this.selectedLibrary.accountId)
      .subscribe({
        next: (res: any) => {
          // Ensure we handle both raw arrays and wrapped response objects
          this.notificationLogs = Array.isArray(res?.notifications)
            ? res?.notifications
            : res?.data || [];
          this.loading = false;
        },
        error: () => {
          this.notificationLogs = [];
          this.loading = false;
        },
      });
  }

  updateRecipients() {
    const audience = this.notificationForm.get('audience')?.value;
    const selectedIds =
      this.notificationForm.get('specificStudents')?.value || [];

    if (audience === 'specific') {
      this.recipientList = this.students.filter((s) =>
        selectedIds.includes(s.value),
      );
    } else if (audience === 'active') {
      this.recipientList = [...this.activeStudents];
    } else if (audience === 'inactive') {
      this.recipientList = [...this.inactiveStudents];
    } else {
      this.recipientList = [];
    }
  }

  applyTemplate(templateValue: string) {
    const selected = this.templates.find((t) => t.value === templateValue);
    if (selected) {
      this.selectedTemplate = selected;
      this.notificationForm.patchValue({
        title: selected.title,
        message: selected.message,
      });
    } else {
      this.selectedTemplate = {};
    }
  }

  sendNotification() {
    if (this.notificationForm.invalid) return;

    this.loading = true;
    const formValue = this.notificationForm.value;

    // const payload = {
    //   title: formValue.title,
    //   message: formValue.message,
    //   platforms: [formValue.platform],
    //   audience: formValue.audience,
    //   specificStudents: formValue.specificStudents,
    //   libraryId: this.selectedLibrary.id || this.selectedLibrary._id,
    // };
    console.log(this.selectedTemplate);
    const payload = {
      channel: formValue.platform, // stringified query
      audience: formValue.audience,
      numberOfRecipients: formValue.specificStudents.length,
      users: formValue.specificStudents,
      templateId: this.selectedTemplate.value,
      templateHeader: this.selectedTemplate.title,
      templateContent: this.selectedTemplate.message,
      partnerId: this.selectedLibrary.accountId,
      placeId: this.selectedLibrary.id || this.selectedLibrary._id,
    };

    const request = this.notificationsService.addPartnerNotification(payload);

    request.subscribe({
      next: (res) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Dispatched',
          detail: 'Notification transmitted successfully',
        });
        this.notificationForm.reset({
          platform: 'app-banner',
          audience: 'active',
          template: 'custom',
          specificStudents: [],
          title: '',
          message: '',
        });
        this.loadLogs();
        this.loading = false;
        this.notificationForm.get('template')?.setValue('');
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Transmission Failed',
          detail: 'Error during dispatch process',
        });
        this.loading = false;
      },
    });
  }

  getPlatformIcon(platform: string) {
    return (
      this.platforms.find((p) => p.value === platform)?.icon ||
      'pi pi-info-circle'
    );
  }

  getPlatformLabel(platform: string) {
    return this.platforms.find((p) => p.value === platform)?.label;
  }

  getStatusSeverity(
    status: string,
  ):
    | 'success'
    | 'secondary'
    | 'info'
    | 'warn'
    | 'danger'
    | 'contrast'
    | undefined {
    switch (status) {
      case 'sent':
        return 'success';
      case 'pending':
        return 'warn';
      case 'failed':
        return 'danger';
      default:
        return 'info';
    }
  }

  toggleStatus(log: any) {
    this.notificationsService
      .updatePartnerNotificationStatus(log._id, log.status)
      .subscribe({
        next: (res: any) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Status Updated',
            detail: 'Notification status changed successfully',
          });
        },
        error: (err: any) => {
          log.status = !log.status; // Revert switch
          this.messageService.add({
            severity: 'error',
            summary: 'Update Failed',
            detail: 'Failed to update notification status',
          });
        },
      });
  }

  showRecipients(log: any) {
    if (log.users && log.users.length > 0) {
      this.selectedRecipients = log.users.map((userId: any) => {
        const student = this.students.find((s) => s.value === userId);
        return student
          ? student
          : { label: `User ID: ${userId}`, value: userId };
      });
    } else {
      // Fallback: if no users array, use audience segment from current data
      if (log.audience === 'active') {
        this.selectedRecipients = this.activeStudents;
      } else if (log.audience === 'inactive') {
        this.selectedRecipients = this.inactiveStudents;
      } else {
        this.selectedRecipients = [];
      }
    }
    this.displayRecipientsModal = true;
  }

  isToday(dateString: string): boolean {
    if (!dateString) return false;
    const date = new Date(dateString);
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }
}
