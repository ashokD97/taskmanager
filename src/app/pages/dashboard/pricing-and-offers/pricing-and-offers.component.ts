import { Component } from '@angular/core';
import { PermissionService } from '../../../shared/services/permission.service';
import { UserPermissions } from '../../../shared/constants/permissions.constant';
import { LibraryDetailsComponent } from '../../admin/library-details/library-details.component';
import { LocalstorageService } from '../../../shared/services/localstorage.service';
import { LSCONST } from '../../../shared/constants/localstorage.constant';

@Component({
  selector: 'app-pricing-and-offers',
  imports: [LibraryDetailsComponent],
  templateUrl: './pricing-and-offers.component.html',
  styleUrl: './pricing-and-offers.component.scss',
})
export class PricingAndOffersComponent {
  selectedLibrary: any;
  constructor(
    private permissionService: PermissionService,
    private localstorageService: LocalstorageService,
  ) {
    this.selectedLibrary =
      this.localstorageService.getItem(LSCONST.SELECTED_LIB) || {};
  }
  get hasProfilePermission() {
    return this.permissionService.hasPermission(UserPermissions.BMSPPROFILE);
  }
}
