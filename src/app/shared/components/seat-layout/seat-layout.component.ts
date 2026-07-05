import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  OnInit,
} from '@angular/core';
import { LibraryService } from '../../services/library.service';

interface SeatMapping {
  items: { [key: string]: string };
  color: string;
  itemColor?: { [key: string]: string };
}

interface SeatMappings {
  [key: string]: SeatMapping;
}

@Component({
  selector: 'app-seat-layout',
  imports: [CommonModule],
  templateUrl: './seat-layout.component.html',
  styleUrl: './seat-layout.component.scss',
})
export class SeatLayoutComponent implements OnChanges, OnInit {
  @Input() visible = false;
  @Input() libraryId = '';
  @Input() seatMappings: SeatMappings | null = null;
  @Input() selectedSeat = '';
  @Input() seatNumbers: string[] = [];
  @Input() isReservedSeat = false;

  @Output() close = new EventEmitter<void>();
  @Output() seatSelect = new EventEmitter<string>();

  isLoading = true;
  scale = 1;

  layoutData: any = null;
  isDragging = false;
  startX = 0;
  startY = 0;
  scrollLeft = 0;
  scrollTop = 0;
  dragged = false;

  constructor(private libraryService: LibraryService) {}

  ngOnInit(): void {
    console.log(this.libraryId);
    this.getSeatLayout();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible) {
      this.prepareLayout();
    }
  }

  getSeatLayout() {
    this.libraryService.getSeatData(this.libraryId).subscribe((res) => {
      console.log(res);
      this.seatMappings = res?.data;
      if (this.visible) {
        this.prepareLayout();
      }
    });
  }

  getIcon(itemType: string): string {
    const iconMap: { [key: string]: string } = {
      seat: 'pi pi-user',
      door: 'pi pi-sign-in',
      table: 'pi pi-th-large',
      kitchen: 'pi pi-shopping-bag',
      washroom: 'pi pi-info-circle',
      display: 'pi pi-desktop',
      stairs: 'pi pi-sort-alt',
      wall: 'pi pi-stop',
      window: 'pi pi-window-maximize',
      pillar: 'pi pi-stop-fill',
      ac: 'pi pi-snowflake',
      plant: 'pi pi-heart-fill',
      lamp: 'pi pi-bolt',
      pathway: 'pi pi-arrow-right',
    };
    return iconMap[itemType] || 'pi pi-circle-fill';
  }

  prepareLayout() {
    this.isLoading = true;

    setTimeout(() => {
      const allPositions = new Set<string>();
      const map = new Map();

      if (this.seatMappings) {
        // Handle special items first (as in React reference)
        const specialMapping = (this.seatMappings as any).special;
        if (specialMapping?.items) {
          for (const [itemType, positions] of Object.entries(
            specialMapping.items,
          )) {
            const posList = this.extractPositions(positions);
            posList.forEach((pos) => {
              if (pos) {
                allPositions.add(pos);
                map.set(pos, {
                  color: specialMapping.color,
                  icon: this.getIcon(itemType),
                  id: null,
                  itemType,
                  itemColor: specialMapping.itemColor?.[itemType],
                });
              }
            });
          }
        }

        // Handle regular seats
        Object.entries(this.seatMappings).forEach(([key, mapping]) => {
          if (key === 'special' || !mapping.items) return;
          Object.entries(mapping.items).forEach(([seatKey, seatId]) => {
            if (typeof seatId === 'string') {
              allPositions.add(seatId);
              map.set(seatId, {
                id: seatKey,
                color: mapping.color,
                type: 'seat',
                itemType: 'seat',
              });
            }
          });
        });
      }

      let maxRow = 0;
      let maxCol = 0;

      allPositions.forEach((pos) => {
        if (pos.includes('-')) {
          const [r, c] = pos.split('-').map(Number);
          if (!isNaN(r)) maxRow = Math.max(maxRow, r);
          if (!isNaN(c)) maxCol = Math.max(maxCol, c);
        }
      });

      const rows = Array.from({ length: maxRow + 2 }, (_, i) => i + 1);
      const cols = Array.from({ length: maxCol + 2 }, (_, i) => i + 1);

      // Pre-calculate neighbor info for better styling
      allPositions.forEach((pos) => {
        const item = map.get(pos);
        if (item && item.itemType && item.itemType !== 'seat') {
          const [r, c] = pos.split('-').map(Number);
          item.neighbors = {
            left: this.hasSameTypeNeighbor(r, c - 1, item.itemType, map),
            right: this.hasSameTypeNeighbor(r, c + 1, item.itemType, map),
            top: this.hasSameTypeNeighbor(r - 1, c, item.itemType, map),
            bottom: this.hasSameTypeNeighbor(r + 1, c, item.itemType, map),
          };
        }
      });

      const usedIcons = this.getUsedIcons();

      this.layoutData = { rows, cols, map, usedIcons };
      this.isLoading = false;
    }, 100);
  }

  private extractPositions(input: any): string[] {
    if (typeof input === 'string') return [input];
    if (Array.isArray(input)) {
      return input.flatMap((i) => this.extractPositions(i));
    }
    return [];
  }

  private hasSameTypeNeighbor(
    r: number,
    c: number,
    type: string,
    map: Map<string, any>,
  ): boolean {
    const neighbor = map.get(`${r}-${c}`);
    return neighbor && neighbor.itemType === type;
  }

  private getUsedIcons() {
    const icons: any[] = [{ type: 'seat', icon: 'pi pi-user', label: 'Seat' }];
    const specialMapping = (this.seatMappings as any)?.special;
    if (specialMapping?.items) {
      Object.keys(specialMapping.items).forEach((itemType) => {
        icons.push({
          type: itemType,
          icon: this.getIcon(itemType),
          label: itemType.charAt(0).toUpperCase() + itemType.slice(1),
        });
      });
    }
    return icons;
  }

  isAvailable(id: string): boolean {
    return this.isReservedSeat && this.seatNumbers.includes(id);
  }

  onSeatClick(id: string) {
    if (this.dragged) return;
    if (this.isAvailable(id)) {
      this.seatSelect.emit(id);
      this.close.emit();
    }
  }

  zoom(event: WheelEvent) {
    event.preventDefault();
    this.scale += event.deltaY * -0.001;
    this.scale = Math.min(Math.max(1, this.scale), 3);
  }

  startDragging(event: MouseEvent) {
    if (event.button !== 0) return; // Only left click
    const container = event.currentTarget as HTMLElement;
    this.isDragging = true;
    this.dragged = false;
    this.startX = event.pageX - container.offsetLeft;
    this.startY = event.pageY - container.offsetTop;
    this.scrollLeft = container.scrollLeft;
    this.scrollTop = container.scrollTop;
  }

  stopDragging() {
    this.isDragging = false;
    // Keep 'dragged' true for a short moment to prevent click event if we moved
    setTimeout(() => {
      this.dragged = false;
    }, 100);
  }

  moveEvent(event: MouseEvent) {
    if (!this.isDragging) return;
    event.preventDefault();

    const container = event.currentTarget as HTMLElement;
    const x = event.pageX - container.offsetLeft;
    const y = event.pageY - container.offsetTop;
    const walkX = (x - this.startX) * 1.5;
    const walkY = (y - this.startY) * 1.5;

    if (Math.abs(walkX) > 5 || Math.abs(walkY) > 5) {
      this.dragged = true;
    }

    container.scrollLeft = this.scrollLeft - walkX;
    container.scrollTop = this.scrollTop - walkY;
  }
}
