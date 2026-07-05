import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { PanelModule } from 'primeng/panel';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { Tooltip } from 'primeng/tooltip';
import { ConfirmationService, MessageService } from 'primeng/api';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputSwitchModule } from 'primeng/inputswitch';
import { LSCONST } from '../../../shared/constants/localstorage.constant';
import { LibraryService } from '../../../shared/services/library.service';
import { LocalstorageService } from '../../../shared/services/localstorage.service';

@Component({
  selector: 'app-print-orders',
  imports: [
    CommonModule,
    ButtonModule,
    RouterModule,
    TableModule,
    TabsModule,
    PanelModule,
    Tooltip,
    PaginatorModule,
    ConfirmDialog,
    ToastModule,
    DialogModule,
    FormsModule,
    InputTextModule,
    InputNumberModule,
    InputSwitchModule,
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './print-orders.component.html',
  styleUrl: './print-orders.component.scss',
})
export class PrintOrdersComponent {
  selectedLibrary: any = {};
  printOrders: any = [];
  first: number = 0;
  rows: number = 5;
  printOrderCount: { [key: string]: number } = { pending: 0, completed: 0 };
  printSettings: any = {
    is_print_service_enabled: false,
    bw_print_rate: 0,
    color_print_rate: 0,
  };
  tempPrintSettings: any = {};
  showEditModal: boolean = false;

  printOrdersColumns: any[] = [
    { field: 'customer_name', header: 'CUSTOMER' },
    { field: 'customer_phone', header: 'CONTACT' },
    { field: 'pdf_name', header: 'FILE' },
    { field: 'print_specs', header: 'PRINT DETAILS' },
    { field: 'created_at', header: 'DATE' },
    { field: 'price', header: 'AMOUNT' },
    { field: 'print_status', header: 'STATUS' },
    { field: 'action', header: 'ACTION' },
  ];

  constructor(
    private libraryService: LibraryService,
    private localstorageService: LocalstorageService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) || {};

    this.getPrintOrders();
    this.getPrintSettings();
  }

  getPrintSettings() {
    this.libraryService
      .getPrintSettings(this.selectedLibrary.id)
      .subscribe((res) => {
        if (res) {
          this.printSettings = {
            is_print_service_enabled: res.status ? true : false,
            bw_print_rate: res.price_bw,
            color_print_rate: res.price_cl,
          };
        }
      });
  }

  openEditModal() {
    this.tempPrintSettings = { ...this.printSettings };
    this.showEditModal = true;
  }

  savePrintSettings() {
    const payload = {
      ...this.tempPrintSettings,
      libraryId: this.selectedLibrary.id,
    };
    this.libraryService.updatePrintSettings(payload).subscribe({
      next: (res) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Print settings updated successfully',
        });
        this.showEditModal = false;
        this.printSettings = { ...this.tempPrintSettings };
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update print settings',
        });
      },
    });
  }

  getPrintOrders() {
    this.libraryService
      .getPrintOrders(this.selectedLibrary.id)
      .subscribe((res) => {
        this.printOrders = res.sort((a: any, b: any) => b.id - a.id);
        this.printOrderCount['pending'] = res.filter(
          (order: any) => order.print_status === 'pending'
        ).length;
        this.printOrderCount['completed'] = res.filter(
          (order: any) => order.print_status === 'completed'
        ).length;
      });
  }

  downloadPDF(data1: any) {
    const payload = {
      pdf_path: data1.pdf_path,
      pdf_name: data1.pdf_name,
    };

    this.libraryService.downloadPDF(payload).subscribe({
      next: (res) => {
        console.log('PDF response:', res);
        const blob = new Blob([res], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = data1.pdf_name;
        a.click();
        window.URL.revokeObjectURL(url);
        this.messageService.add({
          severity: 'info',
          summary: 'Download Success',
          detail: 'PDF downloaded successfully',
        });
      },
      error: (err) => {
        console.error('PDF download error:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Download Failed',
          detail: 'Unable to download PDF. Please try again later.',
        });
      },
    });
  }

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
  }

  confirm1(data: any) {
    console.log('Event:', data);
    this.confirmationService.confirm({
      message: 'Mark this order as complete?',
      header: 'Confirmation',
      closable: true,
      closeOnEscape: true,
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Complete',
      },
      accept: () => {
        const user: any =
          this.localstorageService.getItem(LSCONST.USER_DATA) || {};
        const payload = {
          partnerId: user.id,
          customer_id: data.customer_id,
          libraryId: this.selectedLibrary.id,
          id: data.file_id,
          orderId: data.id,
          status: 'completed',
        };

        this.libraryService
          .changePrintOrdersStatus(payload)
          .subscribe((res) => {
            this.messageService.add({
              severity: 'info',
              summary: 'Complete',
              detail: res.message,
            });

            this.getPrintOrders();
          });
      },
      reject: () => {
        // this.messageService.add({
        //   severity: 'error',
        //   summary: 'Rejected',
        //   detail: 'You have rejected',
        //   life: 3000,
        // });
      },
    });
  }
}
