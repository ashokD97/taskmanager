import { Component } from '@angular/core';
import { UserService } from '../../../shared/services/user.service';
import { ButtonModule } from 'primeng/button';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { CardModule } from 'primeng/card';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { DialogModule } from 'primeng/dialog';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { ChipModule } from 'primeng/chip';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
} from 'primeng/autocomplete';
import { SelectModule } from 'primeng/select';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'app-notifications',
  imports: [
    ButtonModule,
    ToggleSwitchModule,
    CardModule,
    FormsModule,
    PanelModule,
    InputTextModule,
    ReactiveFormsModule,
    MultiSelectModule,
    SelectButtonModule,
    TableModule,
    DialogModule,
    LoaderComponent,
    ToastModule,
    DividerModule,
    ChipModule,
    AutoCompleteModule,
    SelectModule,
    DatePipe,
  ],
  providers: [MessageService],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.scss',
})
export class NotificationsComponent {
  isLibrarySpecific = false;
  isUserSpecific = false;
  isLimitedUsers = false;
  messageBody = '';
  messageTitle = '';
  stateOptions: any[] = [
    { label: 'Info', value: 'info' },
    { label: 'Warning', value: 'warning' },
    { label: 'Alert', value: 'alert' },
    { label: 'Promo', value: 'promo' },
  ];

  messageCategory: string = 'info';
  notificationLogs: any[] = [];
  first = 0;
  rows = 10;
  libraries!: any[];
  usersOptions: any[] = [
    { name: 'All', code: '0' },
    { name: 'Active', code: '1' },
    { name: 'Inactive', code: '2' },
    { name: 'Expiring in 5 days', code: '3' },
    { name: 'Recently Expired (15 days)', code: '4' },
  ];
  preCheckVisible = false;
  loading = false;
  expoTokens: any[] = [];
  selectedUsers: any[] = [];
  selectedLibraries: any[] = [];
  usersList: any[] = [];
  selectedUserCategory!: any;
  templates: any[] = [];
  templateDialogVisible = false;
  templateForm: any = {
    header: '',
    messageContent: '',
    templateType: 'push-notification',
    type: '',
    subType: '',
    templateStatus: 'active',
  };
  editingTemplateId: string | null = null;
  templateTypes: any[] = [
    { label: 'App Banner', value: 'app-banner' },
    { label: 'WhatsApp', value: 'whatsapp' },
    { label: 'Push Notification', value: 'push-notification' },
  ];
  templateStatuses: any[] = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ];

  constructor(
    private userService: UserService,
    private localstorageService: LocalstorageService,
    private notificationsService: NotificationsService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.getNotificationLogs();
    this.getTemplates();
  }

  getTemplates() {
    this.notificationsService.getTemplates().subscribe((res: any) => {
      this.templates = res.templates;
    });
  }

  openAddTemplateDialog() {
    this.editingTemplateId = null;
    this.templateForm = {
      header: '',
      messageContent: '',
      templateType: 'push-notification',
      type: '',
      subType: '',
      templateStatus: 'active',
    };
    this.templateDialogVisible = true;
  }

  editTemplate(template: any) {
    this.editingTemplateId = template._id;
    this.templateForm = { ...template };
    this.templateDialogVisible = true;
  }

  saveTemplate() {
    this.loading = true;
    if (this.editingTemplateId) {
      this.notificationsService
        .editTemplate(this.editingTemplateId, this.templateForm)
        .subscribe(
          (res: any) => {
            this.loading = false;
            this.templateDialogVisible = false;
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Template updated successfully',
            });
            this.getTemplates();
          },
          (err) => {
            this.loading = false;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to update template',
            });
          }
        );
    } else {
      this.notificationsService.addTemplate(this.templateForm).subscribe(
        (res: any) => {
          this.loading = false;
          this.templateDialogVisible = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Template added successfully',
          });
          this.getTemplates();
        },
        (err) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to add template',
          });
        }
      );
    }
  }

  deleteTemplate(id: string) {
    if (confirm('Are you sure you want to delete this template?')) {
      this.loading = true;
      this.notificationsService.deleteTemplate(id).subscribe(
        (res: any) => {
          this.loading = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Template deleted successfully',
          });
          this.getTemplates();
        },
        (err) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete template',
          });
        }
      );
    }
  }

  useTemplate(template: any) {
    this.messageTitle = template.header;
    this.messageBody = template.messageContent;
    this.messageCategory = 'info'; // Default
    this.messageService.add({
      severity: 'info',
      summary: 'Template Applied',
      detail: 'Template content loaded into composer',
    });
  }

  getNotificationLogs() {
    this.loading = true;
    this.notificationsService.getNotificationLogs().subscribe(
      (res: any) => {
        this.loading = false;
        this.notificationLogs = res.notifications.sort(
          (a: any, b: any) =>
            (new Date(b.sentAt) as any) - (new Date(a.sentAt) as any)
        );
      },
      (err) => {
        this.loading = false;
      }
    );
  }

  openPreCheckDialog() {
    this.expoTokens = [];
    if (this.isLimitedUsers) {
      this.expoTokens = this.selectedUsers;
      this.preCheckVisible = true;
    } else {
      this.loading = true;
      const payload = {
        libraryIds: this.isLibrarySpecific
          ? this.selectedLibraries.map((l) => l.id)
          : [],
        userCategory: this.isUserSpecific ? this.selectedUserCategory : '',
      };
      this.notificationsService.calculateRecipients(payload).subscribe(
        (res: any) => {
          this.expoTokens = res.notificationTokens;
          this.loading = false;
          this.preCheckVisible = true;
        },
        (err) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Unable to calculate',
            detail: 'Failed to caluclate recipients.',
            life: 3000,
          });
        }
      );
    }
  }

  sendBulkNotifications() {
    const userData: any = this.localstorageService.getItem(LSCONST.USER_DATA);
    const notificationLog = {
      userId: userData.id,
      query: 'Test',
      message: {
        title: this.messageTitle,
        body: this.messageBody,
      },
      numberOfRecipients: this.expoTokens.length,
      category: this.messageCategory,
      isLibrarySpecific: this.isLibrarySpecific,
      isUserSpecific: this.isUserSpecific,
      expoTokens: this.expoTokens,
    };
    this.loading = true;
    this.userService.sendBulkNotifications(notificationLog).subscribe(
      (res) => {
        console.log(res);
        this.preCheckVisible = false;
        this.loading = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Notifications Sent',
          detail: `Sent Notifications to ${this.expoTokens.length} users.`,
          life: 3000,
        });
        this.getNotificationLogs();
      },
      (err) => {
        this.preCheckVisible = false;
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Operation Failed.',
          detail: 'Failed to send notifications.',
          life: 3000,
        });
      }
    );
  }

  next() {
    this.first = this.first + this.rows;
  }

  prev() {
    this.first = this.first - this.rows;
  }

  reset() {
    this.first = 0;
  }

  pageChange(event: any) {
    this.first = event.first;
    this.rows = event.rows;
  }

  isLastPage(): boolean {
    return this.notificationLogs
      ? this.first + this.rows >= this.notificationLogs.length
      : true;
  }

  isFirstPage(): boolean {
    return this.notificationLogs ? this.first === 0 : true;
  }

  searchUsers(event: AutoCompleteCompleteEvent) {
    console.log(event);
    this.notificationsService.searchUsers(event.query).subscribe((res: any) => {
      this.usersList = res;
    });
  }

  searchLibraries(event: AutoCompleteCompleteEvent) {
    console.log(event);
    this.notificationsService
      .searchLibraries(event.query)
      .subscribe((res: any) => {
        this.libraries = res;
      });
  }
}
