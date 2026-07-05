import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { PanelModule } from 'primeng/panel';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
// import { AppConfigService } from '@/service/appconfigservice';
import { ChartModule } from 'primeng/chart';

@Component({
  selector: 'app-users',
  imports: [
    FormsModule,
    AutoCompleteModule, // <-- Required for p-autoComplete
    InputTextModule,
    IconFieldModule,
    InputIconModule,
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
    ChartModule,
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent {
  searchTerm: any;
  filteredResults: any[] = [];
  first = 0;
  rows = 10;
  users: any[] = [];

  private searchSubject = new Subject<string>();

  constructor(private cd: ChangeDetectorRef) {
    // Debounce logic
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((searchText) => {
        this.filterData(searchText);
      });
  }

  ngOnInit() {
    this.initChart();
  }

  onSearch(event: any) {
    const query = event.query;
    this.searchSubject.next(query);
  }

  filterData(query: string) {
    // Example: Replace this with your actual API call or search logic
    const dummyData = [
      { name: 'Apple' },
      { name: 'Banana' },
      { name: 'Orange' },
      { name: 'Avocado' },
    ];

    this.filteredResults = dummyData.filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase())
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
    return this.users ? this.first + this.rows >= this.users.length : true;
  }

  isFirstPage(): boolean {
    return this.users ? this.first === 0 : true;
  }

  // -------------------------chart starts----------------------------------------------------------------------------------------------------------------------------- //

  // configService: any = inject(AppConfigService);

  basicData: any;

  basicOptions: any;

  platformId = inject(PLATFORM_ID);

  // configService = inject(AppConfigService);

  themeEffect = effect(() => {
    this.initChart();
  });

  initChart() {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);
      const textColor = documentStyle.getPropertyValue('--p-text-color');
      const textColorSecondary = documentStyle.getPropertyValue(
        '--p-text-muted-color'
      );
      const surfaceBorder = documentStyle.getPropertyValue(
        '--p-content-border-color'
      );

      this.basicData = {
        labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2', 'Q3', 'Q4'],
        datasets: [
          {
            label: 'Sales',
            data: [540, 325, 702, 620, 540, 325, 702, 620],
            backgroundColor: ['rgb(8, 145, 178,0.5)'],
            borderColor: ['rgb(6, 182, 212)'],
            borderWidth: 1,
          },
        ],
      };

      this.basicOptions = {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: {
            top: 20,
            bottom: 10,
            left: 15,
            right: 15,
          },
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              color: textColor,
              usePointStyle: true,
              pointStyle: 'circle',
              font: {
                size: 13,
                family: 'Inter, "Segoe UI", sans-serif',
                weight: '500',
              },
              padding: 20,
            },
          },
          title: {
            display: true,
            text: 'Monthly Revenue Breakdown',
            color: textColor,
            font: {
              size: 20,
              weight: '600',
              family: 'Inter, "Segoe UI", sans-serif',
            },
            padding: {
              top: 10,
              bottom: 30,
            },
          },
          tooltip: {
            enabled: true,
            backgroundColor: '#1f2937', // dark background
            titleColor: '#ffffff',
            bodyColor: '#e5e7eb',
            titleFont: {
              size: 13,
              weight: '600',
            },
            bodyFont: {
              size: 13,
            },
            padding: 12,
            cornerRadius: 8,
            boxPadding: 5,
            displayColors: false,
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Month',
              color: textColor,
              font: {
                size: 14,
                weight: '500',
              },
            },
            ticks: {
              color: textColorSecondary,
              font: {
                size: 12,
                weight: '400',
              },
              padding: 10,
            },
            grid: {
              display: false, // no vertical gridlines
              drawTicks: false,
            },
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Revenue ($)',
              color: textColor,
              font: {
                size: 14,
                weight: '500',
              },
            },
            ticks: {
              color: textColorSecondary,
              font: {
                size: 12,
              },
              padding: 8,
            },
            grid: {
              color: 'rgba(200, 200, 200, 0.1)', // light horizontal lines
              borderDash: [6, 6],
              drawBorder: false,
            },
          },
        },
        elements: {
          bar: {
            borderRadius: 8, // Rounded bars
            borderSkipped: false,
          },
        },
        animation: {
          duration: 800,
          easing: 'easeOutQuart',
        },
        interaction: {
          mode: 'nearest',
          axis: 'x',
          intersect: false,
        },
      };

      this.cd.markForCheck();
    }
  }
}
