import { Component, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { PermissionService } from '../../services/permission.service';
@Component({
  selector: 'app-unauthorized',
  imports: [DialogModule, ButtonModule],
  templateUrl: './unauthorized.component.html',
  styleUrl: './unauthorized.component.scss',
})
export class UnauthorizedComponent implements OnInit {
  visible = false;

  constructor(private permissionService: PermissionService) {}

  ngOnInit(): void {
    this.permissionService.UnauthorizedCheck$.subscribe((res) => {
      if (res) this.visible = true;
    });
  }
}
