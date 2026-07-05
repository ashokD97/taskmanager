import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-selector-modal',
  imports: [],
  templateUrl: './selector-modal.component.html',
  styleUrl: './selector-modal.component.scss',
})
export class SelectorModalComponent {
  @Input() visible = false;
  @Input() items: any = [];
  @Input() selectedItemId = '';
  @Output() visibleEvent = new EventEmitter<boolean>();
  @Output() selectionChanged = new EventEmitter<any>();

  constructor() {}

  closeModal() {
    this.visible = false;
    this.visibleEvent.emit(false);
  }

  setSelected(business: any) {
    this.selectionChanged.emit(business);
  }
}
