import { Component, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { PartnersService } from '../../../shared/services/partners.service';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { PickListModule } from 'primeng/picklist';
import { DialogModule } from 'primeng/dialog';
import { CommonModule } from '@angular/common';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { FloatLabelModule } from 'primeng/floatlabel';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
} from 'primeng/autocomplete';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { FormsModule } from '@angular/forms';
import { SelectButtonModule } from 'primeng/selectbutton';
import { CheckboxModule } from 'primeng/checkbox';
import { AllPermissions } from '../../../shared/constants/permissions.constant';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { Router } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-partners',
  imports: [
    CardModule,
    ButtonModule,
    TableModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    PickListModule,
    DialogModule,
    CommonModule,
    LoaderComponent,
    FloatLabelModule,
    AutoCompleteModule,
    FormsModule,
    SelectButtonModule,
    CheckboxModule,
    ConfirmDialogModule,
    ToastModule,
    TooltipModule,
  ],
  templateUrl: './partners.component.html',
  styleUrl: './partners.component.scss',
  providers: [ConfirmationService, MessageService],
})
export class PartnersComponent implements OnInit {
  first = 0;
  rows = 10;
  partners: any[] = [];
  permissions: any = {};
  editPermissionVisible = false;
  addPartnerVisible = false;
  sourcePermissions: any[] = [];
  targetPermissions: any[] = [];
  loading = false;
  selectedPartner: any = {};
  libraries: any[] = [];
  selectedLibrary!: any;
  currentLibrary: any = {};
  partnerName = '';
  partnerEmail = '';
  partnerPhone = '';
  stateOptions: any[] = [
    { label: 'Owner', value: 'BMSP' },
    { label: 'Reception', value: '' },
  ];
  stateValue: string = 'BMSP';
  statusOptions: any[] = [
    { label: 'Off', value: '' },
    { label: 'Published', value: 'Published' },
  ];
  statusValue: string = 'Published';
  accountRemarks = '';
  categories: any[] = [];
  selectedCategories: any[] = [];
  allPermissions: any[] = AllPermissions;

  constructor(
    private partnersService: PartnersService,
    private notificationsService: NotificationsService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private authService: AuthenticationService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.getPartners();
    this.categories = this.allPermissions.filter(
      (p) => p.categoryCode != 'BMSP',
    );
  }

  loginAsPartner(partner: any) {
    this.loading = true;
    this.authService.generatePartnerToken(partner.id).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.token) {
          const url = this.router.serializeUrl(
            this.router.createUrlTree(['/login'], {
              queryParams: { token: res.token, partnerId: partner.id },
            }),
          );
          console.log(url);
          const location = window.location.origin + '/#';
          window.open(location + url, '_blank');
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to generate token.',
          });
        }
      },
      error: (err) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to generate partner login token.',
        });
      },
    });
  }

  getPartners() {
    this.loading = true;
    this.partnersService.getPartners({}).subscribe(
      (res) => {
        this.loading = false;
        this.partners = res.partners.sort((b: any, a: any) => a.id - b.id);
        this.permissions = res.permissions;
      },
      (err) => {
        this.loading = false;
      },
    );
  }

  isLastPage(): boolean {
    return this.partners
      ? this.first + this.rows >= this.partners.length
      : true;
  }

  isFirstPage(): boolean {
    return this.partners ? this.first === 0 : true;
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

  openEditPermissions(partner: any) {
    this.selectedPartner = partner;
    const partnerPermissions = this.permissions[partner.id] || [];
    this.sourcePermissions = this.allPermissions.filter(
      (p) => !partnerPermissions.includes(p.categoryCode),
    );
    this.targetPermissions = this.allPermissions.filter((p) =>
      partnerPermissions.includes(p.categoryCode),
    );
    this.editPermissionVisible = true;
  }

  savePartnerPermissions() {
    const payload = {
      userId: this.selectedPartner?.id,
      permissions: this.targetPermissions.map((p) => {
        return { categoryCode: p.categoryCode };
      }),
    };
    this.loading = true;
    this.partnersService.partnerPermissions(payload).subscribe(
      (res) => {
        this.loading = false;
        this.editPermissionVisible = false;
        this.permissions[this.selectedPartner?.id] = this.targetPermissions.map(
          (p) => p.categoryCode,
        );
        this.clearModal();
      },
      (err) => {
        this.loading = false;
      },
    );
  }

  clearModal() {
    this.selectedPartner = {};
    this.sourcePermissions = this.allPermissions;
    this.targetPermissions = [];
  }

  openAddPartner() {
    this.addPartnerVisible = true;
  }

  searchLibraries(event: AutoCompleteCompleteEvent) {
    this.notificationsService
      .searchLibraries(event.query, true)
      .subscribe((res: any) => {
        this.libraries = res;
      });
  }

  onLibrarySelect() {
    this.currentLibrary = this.selectedLibrary;
  }

  addPartner() {
    let permissions = this.selectedCategories.map((p) => p.categoryCode);
    if (this.stateValue) {
      permissions.unshift(this.stateValue);
    }
    const payload = {
      name: this.partnerName,
      email: this.partnerEmail,
      phone: this.partnerPhone,
      library_id: this.currentLibrary.id,
      published: this.statusValue ? '1' : '0',
      library_ownership: this.accountRemarks,
      permissions,
    };
    this.loading = true;
    this.partnersService.addPartner(payload).subscribe(
      (res) => {
        this.loading = false;
        this.addPartnerVisible = false;
        this.getPartners();
      },
      (err) => {
        this.loading = false;
      },
    );
  }

  changePartnerStatus(event: Event, partner: any) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      header: 'Confirmation',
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
        if (partner.published) {
          this.disablePartner(partner);
        } else {
          this.enablePartner(partner);
        }
      },
      reject: () => {
        // this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'You have rejected', life: 3000 });
      },
    });
  }

  disablePartner(partner: any) {
    this.partnersService.disablePartner({ id: partner.id }).subscribe(
      (res) => {
        this.messageService.add({
          severity: 'info',
          summary: 'Success',
          detail: 'Partner Disbaled.',
          life: 3000,
        });
        this.partners = this.partners.map((p) => {
          if (p.id == partner.id) {
            p.published = 0;
          }
          return p;
        });
      },
      (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Failed',
          detail: 'Unable to update partner status.',
          life: 3000,
        });
      },
    );
  }

  enablePartner(partner: any) {
    this.partnersService.enablePartner({ id: partner.id }).subscribe(
      (res) => {
        this.messageService.add({
          severity: 'info',
          summary: 'Success',
          detail: 'Partner Enabled.',
          life: 3000,
        });
        this.partners = this.partners.map((p) => {
          if (p.id == partner.id) {
            p.published = 1;
          }
          return p;
        });
      },
      (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Failed',
          detail: 'Unable to update partner status.',
          life: 3000,
        });
      },
    );
  }
}
