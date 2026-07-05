import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { IconField } from 'primeng/iconfield';
import { AdminService } from '../../shared/services/admin.service';
import { LocalstorageService } from '../../shared/services/localstorage.service';
import { LSCONST } from '../../shared/constants/localstorage.constant';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { TourService } from '../../shared/services/tour.service';
import { InputNumberModule } from 'primeng/inputnumber';
@Component({
  selector: 'app-add-business',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    DropdownModule,
    ButtonModule,
    SelectButtonModule,
    ToastModule,
    IconField,
    LoaderComponent,
    InputNumberModule,
  ],
  templateUrl: './add-business.component.html',
  styleUrl: './add-business.component.scss',
  providers: [MessageService],
})
export class AddBusinessComponent {
  businessName: string = '';
  selectedType: string = 'library';
  numberOfSeats: number | null = null;
  account: any = {};
  isLoading: boolean = false;
  businessTypes = [
    { label: 'Library', value: 'library', icon: 'pi pi-book' },
    { label: 'Gym', value: 'gym', icon: 'pi pi-bolt' },
    { label: 'School', value: 'school', icon: 'pi pi-building' },
    { label: 'Coaching', value: 'coaching', icon: 'pi pi-users' },
  ];

  constructor(
    private messageService: MessageService,
    private router: Router,
    private adminService: AdminService,
    private localstorageService: LocalstorageService,
    private tourService: TourService,
  ) {
    this.account = this.localstorageService.getItem(LSCONST.SELECTED_ACCOUNT);
    console.log(this.account);
  }

  submitBusiness() {
    if (!this.businessName || !this.selectedType) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Please fill out Name and Category.',
        life: 3000,
      });
      return;
    }

    if (
      (this.selectedType === 'library' || this.selectedType === 'coaching') &&
      (!this.numberOfSeats || this.numberOfSeats > 999)
    ) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: this.numberOfSeats
          ? 'Number of seats cannot exceed 999.'
          : 'Please enter the number of seats.',
        life: 3000,
      });
      return;
    }
    this.addBusiness();
  }

  addBusiness() {
    const payload = {
      name: this.businessName,
      category: this.selectedType,
      numberOfSeats: this.numberOfSeats || 50,
      partnerId: this.account.accountId,
    };
    this.isLoading = true;
    this.adminService.addBusiness(payload).subscribe(
      (res: any) => {
        this.isLoading = false;
        const account: any = this.localstorageService.getItem(
          LSCONST.SELECTED_ACCOUNT,
        );
        this.localstorageService.setItem(LSCONST.SELECTED_ACCOUNT, {
          ...account,
          entityId: res?.accountId,
          name: this.businessName,
        });
        if (this.selectedType !== 'school') {
          this.localstorageService.setItem(LSCONST.SELECTED_LIB, {
            ...account,
            library_id: res?.accountId,
            id: res?.accountId,
            name: this.businessName,
            seats: this.numberOfSeats || 50,
          });
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Business details saved successfully!',
          life: 3000,
        });

        // Navigate to dashboard or next setup step after short delay
        setTimeout(() => {
          this.tourService.isFromAddBusiness.set(true);
          this.tourService.tourEnabled = true;
          this.router.navigate(['/']);
        }, 500);
      },
      (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Unable to add business. Please try after some time.',
          life: 3000,
        });
      },
    );
  }
}
