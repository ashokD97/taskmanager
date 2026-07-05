import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { CommonModule } from '@angular/common';
import { FloatLabelModule } from 'primeng/floatlabel';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
} from 'primeng/autocomplete';
import { ReviewService } from '../../../shared/services/review.service';
import { TableModule } from 'primeng/table';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { Dialog } from 'primeng/dialog';
import { PanelModule } from 'primeng/panel';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { CardModule } from 'primeng/card';
import { TreeSelect } from 'primeng/treeselect';

@Component({
  selector: 'app-review',
  imports: [
    CommonModule,
    FormsModule,
    LoaderComponent,
    FloatLabelModule,
    AutoCompleteModule,
    TableModule,
    PaginatorModule,
    Dialog,
    PanelModule,
    ButtonModule,
    ChartModule,
    CardModule,
    TreeSelect,
  ],
  templateUrl: './review.component.html',
  styleUrl: './review.component.scss',
})
export class ReviewComponent {
  first: number = 0;
  rows: number = 5;
  loading = false;
  libraries: any[] = [];
  selectedLibrary!: any;
  reviews: any[] = [];
  allReviews: any[] = [];
  allLibraryReviewsData: any[] = [];
  popupName: string = '';
  popupColumns: any[] = [];
  popupData: any[] = [];
  viewModal: boolean = false;
  data: any;
  options: any;
  selectedNodes: any;
  filteredReviews: any[] = [];

  libraryReviewColumns: any[] = [
    {
      field: 'reviewId',
      header: 'Review ID',
      width: '200px',
      minWidth: '180px',
    },
    {
      field: 'userId',
      header: 'User ID',
      width: '100px',
      minWidth: '80px',
    },
    {
      field: 'userName',
      header: 'User Name',
      width: '300px',
      minWidth: '180px',
    },
    {
      field: 'date',
      header: 'Review Date',
      width: '100px',
      minWidth: '80px',
    },
    {
      field: 'rating',
      header: 'Rating',
      width: '100px',
      minWidth: '80px',
    },
    { field: 'review', header: 'Review', width: '400px', minWidth: '100px' },
    {
      field: 'helpfulCount',
      header: 'Helpful Count',
      width: '100px',
      minWidth: '80px',
    },
    {
      field: 'helpfulUsers',
      header: 'Helpful Users',
      width: '150px',
      minWidth: '120px',
    },
    {
      field: 'notHelpfulCount',
      header: 'Not Helpful Count',
      width: '100px',
      minWidth: '80px',
    },
    {
      field: 'notHelpfulUsers',
      header: 'Not Helpful Users',
      width: '100px',
      minWidth: '80px',
    },
    { field: 'action', header: 'Action', width: '120px', minWidth: '100px' },
  ];

  helpfulColumns: any[] = [
    {
      field: 'id',
      header: 'User ID',
      width: '100px',
      minWidth: '80px',
    },
    { field: 'name', header: 'User name', width: '300px', minWidth: '120px' },
  ];

  allLibraryReviews: any[] = [
    {
      field: 'libraryName',
      header: 'Library Name',
      width: '100px',
      minWidth: '100px',
    },
    {
      field: 'rating',
      header: 'Count',
      width: '10px',
      minWidth: '10px',
    },
  ];

  nodes: any[] = [
    {
      key: '0',
      label: 'Date',
      data: 'Documents Folder',
      icon: 'pi pi-fw pi-calendar',
      children: [
        {
          key: '0-0',
          label: 'Today',
          data: 'Work Folder',
          icon: 'pi pi-fw pi-calendar',
        },
        {
          key: '0-1',
          label: 'Last 7 Days',
          data: 'Home Folder',
          icon: 'pi pi-fw pi-calendar',
        },
        {
          key: '0-2',
          label: 'Last 30 Days',
          data: 'Home Folder',
          icon: 'pi pi-fw pi-calendar',
        },
        {
          key: '0-3',
          label: 'Older then 30 days',
          data: 'Home Folder',
          icon: 'pi pi-fw pi-calendar',
        },
      ],
    },
    {
      key: '1',
      label: 'Rating',
      data: 'Documents Folder',
      icon: 'pi pi-fw pi-star',
      children: [
        {
          key: '1-0',
          label: '5 Stars',
          data: 'Work Folder',
          icon: 'pi pi-fw pi-star',
        },
        {
          key: '1-1',
          label: '4 Stars',
          data: 'Home Folder',
          icon: 'pi pi-fw pi-star',
        },
        {
          key: '1-2',
          label: '3 Stars',
          data: 'Home Folder',
          icon: 'pi pi-fw pi-star',
        },
        {
          key: '1-3',
          label: '2 Stars',
          data: 'Home Folder',
          icon: 'pi pi-fw pi-star',
        },
        {
          key: '1-4',
          label: '1 Star',
          data: 'Home Folder',
          icon: 'pi pi-fw pi-star',
        },
      ],
    },
  ];

  constructor(private reviewService: ReviewService) {}

  ngOnInit() {
    this.reviewService.getAllLibraryReviews().subscribe((res: any) => {
      this.allReviews = res;
      const libraryMap: {
        [key: string]: { libraryName: string; rating: number };
      } = {};

      res.forEach((review: any) => {
        if (!libraryMap[review.libraryId]) {
          libraryMap[review.libraryId] = {
            libraryName: review.libraryName,
            rating: 1,
          };
        } else {
          libraryMap[review.libraryId].rating += 1;
        }
      });

      this.allLibraryReviewsData = Object.values(libraryMap);
      this.initChart();
    });
  }

  searchLibraries(event: AutoCompleteCompleteEvent) {
    this.reviewService.getLibraryNames(event.query).subscribe((res: any) => {
      this.libraries = res;
    });
  }

  onLibrarySelect(event: any) {
    this.selectedLibrary = event.value.name;

    this.reviewService
      .getLibraryReviews(event.value.id)
      .subscribe((res: any) => {
        this.reviews = res.sort((a: any, b: any) => {
          const parseDate = (dateStr: string) => {
            const [day, month, year] = dateStr.split('/').map(Number);
            return new Date(year, month - 1, day);
          };
          return parseDate(b.date).getTime() - parseDate(a.date).getTime();
        });
        this.filteredReviews = this.reviews;
      });
  }

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
  }

  viewHelpfulUsers(helpfulUsers: any, type: string) {
    this.popupColumns = this.helpfulColumns;
    this.popupData = helpfulUsers;
    this.popupName = type;
    this.viewModal = true;
  }

  initChart() {
    const documentStyle = getComputedStyle(document.documentElement);
    const distinctDates = [...new Set(this.allReviews.map((r) => r.date))].sort(
      (a, b) => {
        const parseDate = (dateStr: string) => {
          const [day, month, year] = dateStr.split('/').map(Number);
          return new Date(year, month - 1, day);
        };
        return parseDate(a).getTime() - parseDate(b).getTime();
      }
    );
    const reviewCounts = distinctDates.map(
      (date) => this.allReviews.filter((r) => r.date === date).length
    );

    this.data = {
      labels: distinctDates,
      datasets: [
        {
          label: 'Reviews (last 30 days)',
          data: reviewCounts,
          fill: false,
          borderColor: documentStyle.getPropertyValue('--p-cyan-500'),
          tension: 0.4,
        },
        // {
        //   label: 'Library Rating',
        //   data: libraryRatings,
        //   fill: false,
        //   borderColor: documentStyle.getPropertyValue('--p-green-500'),
        //   tension: 0.4,
        // },
        // {
        //   label: 'Helpful Count',
        //   data: this.allReviews.map((review) => review.helpfulCount),
        //   fill: false,
        //   borderColor: documentStyle.getPropertyValue('--p-green-500'),
        //   tension: 0.4,
        // },
        // {
        //   label: 'Not Helpful Count',
        //   data: this.allReviews.map((review) => review.notHelpfulCount),
        //   fill: false,
        //   borderColor: documentStyle.getPropertyValue('--p-red-500'),
        //   tension: 0.4,
        // },
      ],
    };

    this.options = {
      plugins: {
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const index = context.dataIndex;
              const currentDate = this.data.labels[index];
              const reviewsToday = this.allReviews.filter(
                (r) => r.date === currentDate
              );
              const totalReviews = reviewsToday.length;

              let prevRating = 'N/A';

              if (index > 0) {
                const prevDate = this.data.labels[index - 1];
                const reviewsPrev = this.allReviews.filter(
                  (r) => r.date === prevDate
                );
                prevRating = reviewsPrev[0]?.rating ?? 'N/A';
              }

              return [
                `Reviews: ${totalReviews}`,
                `5 Stars: ${
                  reviewsToday.filter((r) => r.rating === '5.0').length
                }`,
                `4 Stars: ${
                  reviewsToday.filter((r) => r.rating === '4.0').length
                }`,
                `3 Stars: ${
                  reviewsToday.filter((r) => r.rating === '3.0').length
                }`,
                `2 Stars: ${
                  reviewsToday.filter((r) => r.rating === '2.0').length
                }`,
                `1 Stars: ${
                  reviewsToday.filter((r) => r.rating === '1.0').length
                }`,
              ];
            },
          },
        },
      },
    };
  }

  applyFilter() {
    if (!this.selectedNodes || this.selectedNodes.length === 0) {
      this.filteredReviews = this.reviews;
      return;
    }

    const filterLogic: { [label: string]: (review: any) => boolean } = {
      Today: (review) => {
        const today = new Date().toLocaleDateString();
        const reviewDate = new Date(review.date).toLocaleDateString();

        return reviewDate === today;
      },

      'Last 7 Days': (review) => {
        const reviewDate = new Date(review.date);
        const now = new Date();
        const diff =
          (now.getTime() - reviewDate.getTime()) / (1000 * 3600 * 24);
        return diff <= 7;
      },
      'Last 30 Days': (review) => {
        const reviewDate = new Date(review.date);
        const now = new Date();
        const diff =
          (now.getTime() - reviewDate.getTime()) / (1000 * 3600 * 24);
        return diff <= 30;
      },
      'Older then 30 days': (review) => {
        const reviewDate = new Date(review.date);
        const now = new Date();
        const diff =
          (now.getTime() - reviewDate.getTime()) / (1000 * 3600 * 24);
        return diff > 30;
      },
      '5 Stars': (review) => review.rating === '5.0',
      '4 Stars': (review) => review.rating === '4.0',
      '3 Stars': (review) => review.rating === '3.0',
      '2 Stars': (review) => review.rating === '2.0',
      '1 Star': (review) => review.rating === '1.0',
    };

    this.filteredReviews = this.reviews.filter((review) => {
      return this.selectedNodes.some((filter: any) => {
        const logic = filterLogic[filter.label];
        if (logic) {
          return logic(review);
        }

        return true;
      });
    });
  }

  clearFilter() {
    this.selectedNodes = [];
    this.filteredReviews = this.reviews;
  }
}
