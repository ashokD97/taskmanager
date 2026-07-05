import { Component } from '@angular/core';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { CoursesService } from '../../../shared/services/courses.service';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { PanelModule } from 'primeng/panel';
import { ButtonModule } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { DropdownModule } from 'primeng/dropdown';
import { FileUpload } from 'primeng/fileupload';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { MultiSelectModule } from 'primeng/multiselect';
import { TooltipModule } from 'primeng/tooltip';
import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-courses',
  imports: [
    CommonModule,
    LoaderComponent,
    TableModule,
    ScrollPanelModule,
    PaginatorModule,
    PanelModule,
    ButtonModule,
    Dialog,
    InputTextModule,
    InputTextarea,
    FormsModule,
    SelectModule,
    DropdownModule,
    FileUpload,
    ToastModule,
    MultiSelectModule,
    TooltipModule,
    TabsModule,
  ],
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.scss',
  providers: [MessageService],
})
export class CoursesComponent {
  allCourses: any[] = [];
  popupColumns: any[] = [];
  popupData: any[] = [];
  popupName: string = '';
  loading = false;
  first: number = 0;
  rows: number = 5;
  viewModal: boolean = false;
  changeModal: boolean = false;
  payloadData: any = {};
  itemType = ['course', 'batches', 'test'];
  itemVariant = ['paid', 'coupon', 'referral'];
  categoryoptions: any[] = [
    { name: 'all' },
    { name: 'Design' },
    { name: 'featured' },
  ];
  subCategoryOptions: any[] = [
    { name: 'all' },
    { name: 'Design' },
    { name: 'featured' },
  ];
  addedCategories: string[] = [];
  addedSubCategories: string[] = [];
  couponTypeOptions = ['static', 'dynamic'];

  // Category dialog and logic
  addCategoryDialogVisible = false;
  newCategoryName: string = '';
  // SubCategory dialog and logic
  addSubCategoryDialogVisible = false;
  newSubCategoryName: string = '';

  // Tab management properties
  activeTabIndex: number = 0;
  tabs = [
    {
      label: 'Courses',
      value: 'course',
      icon: 'pi pi-book',
      description: 'Manage educational courses',
    },
    {
      label: 'Batches',
      value: 'batches',
      icon: 'pi pi-users',
      description: 'Manage student batches',
    },
    {
      label: 'Tests',
      value: 'test',
      icon: 'pi pi-file-edit',
      description: 'Manage assessments and tests',
    },
  ];

  // Filtered data arrays
  coursesData: any[] = [];
  batchesData: any[] = [];
  testsData: any[] = [];

  // Properties to track old and new images
  oldCourseImage: string = '';
  newCourseImage: string = '';
  oldInstituteAvatar: string = '';
  newInstituteAvatar: string = '';
  oldInstructorAvatars: string[] = [];
  newInstructorAvatars: string[] = [];
  oldDemoVideoThumbnails: string[] = [];
  newDemoVideoThumbnails: string[] = [];

  // Properties to track selected files before upload
  selectedCourseImage: File | null = null;
  selectedInstituteAvatar: File | null = null;
  selectedInstructorAvatars: (File | null)[] = [];
  selectedDemoVideoThumbnails: (File | null)[] = [];

  // Image preview modal properties
  imagePreviewModal: boolean = false;
  previewImageUrl: string = '';
  previewImageAlt: string = '';
  previewImageName: string = '';

  printOrdersColumns: any[] = [
    { field: 'title', header: 'Title', width: '300px', minWidth: '180px' },
    // {
    //   field: 'description',
    //   header: 'Description',
    //   width: '300px',
    //   minWidth: '180px',
    // },
    // { field: 'code', header: 'Course Code' },
    { field: 'type', header: 'Type', width: '100px', minWidth: '80px' },
    { field: 'variant', header: 'Variant', width: '100px', minWidth: '80px' },
    // { field: 'courseImage', header: 'Course Image' },
    // { field: 'instructor', header: 'Instructor' },
    // { field: 'instituteAvatar', header: 'Institute Avatar' },
    {
      field: 'instituteName',
      header: 'Institute Name',
      width: '150px',
      minWidth: '120px',
    },
    // { field: 'instituteCode', header: 'Institute Code' },
    // { field: 'rating', header: 'Rating' },
    // { field: 'lesson', header: 'Lesson' },
    // { field: 'duration', header: 'Duration' },
    { field: 'price', header: 'Price', width: '80px', minWidth: '60px' },
    {
      field: 'category',
      header: 'Category',
      width: '150px',
      minWidth: '120px',
    },
    {
      field: 'subcategory',
      header: 'Subcategory',
      width: '150px',
      minWidth: '120px',
    },
    // { field: 'inclusion', header: 'Inclusion' },
    // { field: 'additionalDescription', header: 'Additional Description' },
    // { field: 'demoVideo', header: 'Demo Video' },
    { field: 'link', header: 'Course Link', width: '300px', minWidth: '120px' },
    { field: 'coupon', header: 'Coupon', width: '100px', minWidth: '80px' },
    // { field: 'faqs', header: 'Faqs' },
    // { field: 'discount', header: 'Discount' },
    {
      field: 'isPublished',
      header: 'Published',
      width: '100px',
      minWidth: '80px',
    },
    { field: 'action', header: 'Action', width: '120px', minWidth: '100px' },
  ];

  instructorDataColumns: any[] = [
    {
      field: 'instructorName',
      header: 'Name',
      width: '200px',
      minWidth: '150px',
    },
    {
      field: 'experience',
      header: 'Experience',
      width: '120px',
      minWidth: '100px',
    },
    {
      field: 'instructorAvatar',
      header: 'Instructor Avatar',
      width: '120px',
      minWidth: '100px',
    },
  ];

  inclusionColumns: any[] = [
    { field: 'icon', header: 'Icon', width: '100px', minWidth: '80px' },
    { field: 'text', header: 'Text', width: '300px', minWidth: '200px' },
  ];

  demoVideoColumns: any[] = [
    { field: 'name', header: 'Name', width: '200px', minWidth: '150px' },
    {
      field: 'category',
      header: 'Category',
      width: '150px',
      minWidth: '120px',
    },
    { field: 'image', header: 'Image', width: '120px', minWidth: '100px' },
    { field: 'link', header: 'Link', width: '300px', minWidth: '200px' },
  ];

  couponColumns: any[] = [
    { field: 'type', header: 'Type', width: '150px', minWidth: '120px' },
    { field: 'value', header: 'Value', width: '120px', minWidth: '100px' },
  ];

  faqsColumns: any[] = [
    {
      field: 'question',
      header: 'Question',
      width: '300px',
      minWidth: '200px',
    },
    { field: 'answer', header: 'Answer', width: '400px', minWidth: '250px' },
  ];

  constructor(
    private coursesService: CoursesService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.getAllCourses();
  }

  showAddCategoryDialog() {
    this.addCategoryDialogVisible = true;
    this.newCategoryName = '';
  }

  addCategory() {
    if (this.newCategoryName) {
      const exists = this.categoryoptions.some(
        (cat) =>
          cat.name.toLowerCase() === this.newCategoryName.trim().toLowerCase()
      );
      if (exists) {
        // this.messageService.add({
        //   severity: 'warn',
        //   summary: 'Duplicate Category',
        //   detail: 'This category already exists.'
        // });
        return;
      }
      this.categoryoptions.push({ name: this.newCategoryName });
      if (!this.payloadData.category) {
        this.payloadData.category = [];
      }
      this.payloadData.category.push({ name: this.newCategoryName });
      this.addedCategories.push(this.newCategoryName);
      this.addCategoryDialogVisible = false;
    }
  }

  clearSelectedCategories() {
    this.payloadData.category = [];
  }

  showAddSubCategoryDialog() {
    this.addSubCategoryDialogVisible = true;
    this.newSubCategoryName = '';
  }

  addSubCategory() {
    if (this.newSubCategoryName) {
      const exists = this.subCategoryOptions.some(
        (sub) =>
          sub.name.toLowerCase() ===
          this.newSubCategoryName.trim().toLowerCase()
      );
      if (exists) {
        // this.messageService.add({
        //   severity: 'warn',
        //   summary: 'Duplicate Subcategory',
        //   detail: 'This subcategory already exists.'
        // });
        return;
      }
      this.subCategoryOptions.push({ name: this.newSubCategoryName });
      if (!this.payloadData.subcategory) {
        this.payloadData.subcategory = [];
      }
      this.payloadData.subcategory.push({ name: this.newSubCategoryName });
      this.addedSubCategories.push(this.newSubCategoryName);
      this.addSubCategoryDialogVisible = false;
    }
  }

  clearSelectedSubCategories() {
    this.payloadData.subcategory = [];
  }

  onTabChange(event: any) {
    this.activeTabIndex = event.value;
    this.first = 0; // Reset pagination when switching tabs
  }

  filterDataByType() {
    this.coursesData = this.allCourses.filter((item) => item.type === 'course');
    this.batchesData = this.allCourses.filter(
      (item) => item.type === 'batches'
    );
    this.testsData = this.allCourses.filter((item) => item.type === 'test');
  }

  getTabHeader(tab: any): string {
    const count = this.getTabDataByType(tab.value).length;
    return `${tab.label} (${count})`;
  }

  getTabDataByType(type: string): any[] {
    switch (type) {
      case 'course':
        return this.coursesData;
      case 'batches':
        return this.batchesData;
      case 'test':
        return this.testsData;
      default:
        return [];
    }
  }

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
  }

  getAllCourses() {
    this.loading = true;
    this.payloadData = {};
    this.coursesService.getAllCourses().subscribe(
      (res) => {
        this.loading = false;
        this.allCourses = res;
        this.filterDataByType(); // Filter data after fetching all courses
      },
      (err) => {
        this.loading = false;
        console.error('Error fetching courses:', err);
      }
    );
  }

  viewInstructor(instructorData: any, type: string, name: string) {
    if (type === 'instructor') this.popupColumns = this.instructorDataColumns;
    else if (type === 'inclusion') this.popupColumns = this.inclusionColumns;
    else if (type === 'demoVideo') this.popupColumns = this.demoVideoColumns;
    else if (type === 'coupon') this.popupColumns = this.couponColumns;
    else if (type === 'faqs') this.popupColumns = this.faqsColumns;

    this.popupData = instructorData;
    this.popupName = name;
    this.viewModal = true;
  }

  // General function to handle all image uploads
  onImageUpload(event: any, imageType: string, index?: number) {
    // Check if course code is available before allowing upload
    if (!this.payloadData.code) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Course Code Required',
        detail: 'Please enter a course code before uploading images.',
      });
      return;
    }

    if (event.files && event.files[0]) {
      let oldImageKey = '';
      let newImageKey = '';
      let payloadPath = '';

      // Determine the keys and paths based on image type
      switch (imageType) {
        case 'courseImage':
          oldImageKey = 'oldCourseImage';
          newImageKey = 'newCourseImage';
          payloadPath = 'courseImage';
          break;
        case 'instituteAvatar':
          oldImageKey = 'oldInstituteAvatar';
          newImageKey = 'newInstituteAvatar';
          payloadPath = 'instituteAvatar';
          break;
        case 'instructorAvatar':
          oldImageKey = 'oldInstructorAvatars';
          newImageKey = 'newInstructorAvatars';
          payloadPath = `instructor[${index}].instructorAvatar`;
          break;
        case 'demoVideoThumbnail':
          oldImageKey = 'oldDemoVideoThumbnails';
          newImageKey = 'newDemoVideoThumbnails';
          payloadPath = `demoVideo[${index}].image`;
          break;
        default:
          console.error('Unknown image type:', imageType);
          return;
      }

      // Store the old image before updating
      if (index !== undefined) {
        // For array-based images (instructor, demo video)
        const currentValue = this.getNestedValue(this.payloadData, payloadPath);
        (this as any)[oldImageKey][index] = currentValue || '';
      } else {
        // For single images (course, institute)
        (this as any)[oldImageKey] = this.payloadData[payloadPath] || '';
      }

      // Set the new image - use the server response URL, not the blob URL
      let newImageUrl = '';
      console.log('here', event);

      // Check for response in different possible locations
      let responseData = null;

      // First try originalEvent (Angular HttpClient response)
      if (event.originalEvent && event.originalEvent.body) {
        responseData = event.originalEvent.body;
      }
      // Then try xhr response
      else if (event.xhr && event.xhr.response) {
        try {
          responseData = JSON.parse(event.xhr.response);
        } catch (e) {
          console.error('Error parsing xhr response:', e);
        }
      }

      if (responseData) {
        // Prioritize imageUrl from response, then fallback to other options
        newImageUrl =
          responseData.imageUrl ||
          responseData.url ||
          responseData[imageType] ||
          '';
        console.log('newImageUrl', newImageUrl);
        if (newImageUrl) {
          this.setNestedValue(this.payloadData, payloadPath, newImageUrl);

          // Clear the selected file after successful upload
          this.clearSelectedFile(imageType, index);

          // Show success message
          this.messageService.add({
            severity: 'success',
            summary: 'Upload Successful',
            detail: 'Image uploaded successfully!',
          });
        }
      } else {
        // If no server response, use blob URL for preview only
        newImageUrl = event.files[0].objectURL || event.files[0].name;
      }

      // Update the new image tracking
      if (index !== undefined) {
        (this as any)[newImageKey][index] = newImageUrl;
      } else {
        (this as any)[newImageKey] = newImageUrl;
      }
    }
  }

  // Handle file selection for preview
  onFileSelect(event: any, imageType: string, index?: number) {
    if (event.files && event.files[0]) {
      const file = event.files[0];

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);

      // Store selected file and preview
      switch (imageType) {
        case 'courseImage':
          this.selectedCourseImage = file;
          this.newCourseImage = previewUrl;
          break;
        case 'instituteAvatar':
          this.selectedInstituteAvatar = file;
          this.newInstituteAvatar = previewUrl;
          break;
        case 'instructorAvatar':
          if (index !== undefined) {
            // Ensure array is initialized
            while (this.selectedInstructorAvatars.length <= index) {
              this.selectedInstructorAvatars.push(null);
            }
            while (this.newInstructorAvatars.length <= index) {
              this.newInstructorAvatars.push('');
            }
            this.selectedInstructorAvatars[index] = file;
            this.newInstructorAvatars[index] = previewUrl;
          }
          break;
        case 'demoVideoThumbnail':
          if (index !== undefined) {
            // Ensure array is initialized
            while (this.selectedDemoVideoThumbnails.length <= index) {
              this.selectedDemoVideoThumbnails.push(null);
            }
            while (this.newDemoVideoThumbnails.length <= index) {
              this.newDemoVideoThumbnails.push('');
            }
            this.selectedDemoVideoThumbnails[index] = file;
            this.newDemoVideoThumbnails[index] = previewUrl;
          }
          break;
      }
    }
  }

  // Clear selected file
  clearSelectedFile(imageType: string, index?: number) {
    console.log('clearSelectedFile', imageType, index);
    switch (imageType) {
      case 'courseImage':
        console.log('courseImage');
        this.selectedCourseImage = null;
        this.newCourseImage = '';
        break;
      case 'instituteAvatar':
        this.selectedInstituteAvatar = null;
        this.newInstituteAvatar = '';
        break;
      case 'instructorAvatar':
        if (
          index !== undefined &&
          index < this.selectedInstructorAvatars.length
        ) {
          this.selectedInstructorAvatars[index] = null;
          this.newInstructorAvatars[index] = '';
        }
        break;
      case 'demoVideoThumbnail':
        if (
          index !== undefined &&
          index < this.selectedDemoVideoThumbnails.length
        ) {
          this.selectedDemoVideoThumbnails[index] = null;
          this.newDemoVideoThumbnails[index] = '';
        }
        break;
    }
  }

  // Handle file upload cancellation
  onFileUploadCancel(event: any, imageType: string, index?: number) {
    // Clear the selected file when upload is cancelled
    this.clearSelectedFile(imageType, index);

    this.messageService.add({
      severity: 'info',
      summary: 'Upload Cancelled',
      detail: 'File upload was cancelled.',
    });
  }

  // Handle file upload error
  onFileUploadError(event: any, imageType: string, index?: number) {
    // Clear the selected file when upload fails
    this.clearSelectedFile(imageType, index);

    this.messageService.add({
      severity: 'error',
      summary: 'Upload Failed',
      detail: 'Failed to upload image. Please try again.',
    });
  }

  // Open image preview modal
  openImagePreview(
    imageUrl: string,
    altText: string = 'Image Preview',
    imageName: string = ''
  ) {
    if (imageUrl) {
      this.previewImageUrl = imageUrl;
      this.previewImageAlt = altText;
      this.previewImageName = imageName;
      this.imagePreviewModal = true;
    }
  }

  // Close image preview modal
  closeImagePreview() {
    this.imagePreviewModal = false;
    this.previewImageUrl = '';
    this.previewImageAlt = '';
    this.previewImageName = '';
  }

  // Helper methods for safe file access
  getSelectedFileName(files: (File | null)[], index: number): string {
    return files[index]?.name || '';
  }

  getSelectedFileSize(files: (File | null)[], index: number): string {
    const file = files[index];
    return file ? (file.size / 1024).toFixed(1) : '0';
  }

  /**
   * Ensures all selected categories are present in the dropdown options
   * Handles both string[] and {name:string}[]
   * Also sets them as selected in payloadData.category
   */
  syncCategoryOptionsWithSelected() {
    if (Array.isArray(this.payloadData.category)) {
      const selected: any[] = [];
      this.payloadData.category.forEach((cat: any) => {
        const catName = typeof cat === 'string' ? cat : cat.name;
        if (catName && !this.categoryoptions.some((c) => c.name === catName)) {
          this.categoryoptions.push({ name: catName });
        }
        selected.push({ name: catName });
      });
      this.payloadData.category = selected;
    }
  }

  /**
   * Ensures all selected subcategories are present in the dropdown options
   * Handles both string[] and {name:string}[]
   * Also sets them as selected in payloadData.subcategory
   */
  syncSubCategoryOptionsWithSelected() {
    if (Array.isArray(this.payloadData.subcategory)) {
      const selected: any[] = [];
      this.payloadData.subcategory.forEach((sub: any) => {
        const subName = typeof sub === 'string' ? sub : sub.name;
        if (
          subName &&
          !this.subCategoryOptions.some((s) => s.name === subName)
        ) {
          this.subCategoryOptions.push({ name: subName });
        }
        selected.push({ name: subName });
      });
      this.payloadData.subcategory = selected;
    }
  }

  // Helper function to get nested object values
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      if (key.includes('[') && key.includes(']')) {
        const arrayKey = key.split('[')[0];
        const index = parseInt(key.split('[')[1].split(']')[0]);
        return current[arrayKey] && current[arrayKey][index];
      }
      return current && current[key];
    }, obj);
  }

  // Helper function to set nested object values
  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    const target = keys.reduce((current, key) => {
      if (key.includes('[') && key.includes(']')) {
        const arrayKey = key.split('[')[0];
        const index = parseInt(key.split('[')[1].split(']')[0]);
        if (!current[arrayKey]) current[arrayKey] = [];
        if (!current[arrayKey][index]) current[arrayKey][index] = {};
        return current[arrayKey][index];
      }
      if (!current[key]) current[key] = {};
      return current[key];
    }, obj);
    target[lastKey] = value;
  }

  onAddCourse() {
    this.popupName = 'Add Item';
    this.payloadData = {};
    this.resetImageTracking();
    this.payloadData.code = '';

    // Set default type based on current tab
    const currentTab = this.tabs[this.activeTabIndex];
    this.payloadData.type = currentTab.value;

    this.syncCategoryOptionsWithSelected();
    this.syncSubCategoryOptionsWithSelected();
    this.changeModal = true;
  }

  /**
   * Validates if a course code is not empty and is unique
   * @param code string - The course code to validate
   * @returns boolean - True if valid, false otherwise
   */
  private isValidCourseCode(code: string): boolean {
    if (!code || typeof code !== 'string' || code.trim() === '') return false;

    // Check if the code already exists in other courses (for new courses)
    if (!this.payloadData._id) {
      const existingCourse = this.allCourses.find(
        (course) =>
          course.code && course.code.toLowerCase() === code.toLowerCase()
      );
      return !existingCourse;
    }

    return true;
  }

  /**
   * Validates the course code when user manually enters it
   */
  validateCourseCode(): void {
    if (
      this.payloadData.code &&
      !this.isValidCourseCode(this.payloadData.code)
    ) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Invalid Course Code',
        detail: 'Course code must be unique and not empty',
      });
    }
  }

  onEditCourse(course: any) {
    this.popupName = 'Edit Item';
    this.payloadData = JSON.parse(JSON.stringify(course));
    this.resetImageTracking();
    this.syncCategoryOptionsWithSelected();
    this.syncSubCategoryOptionsWithSelected();
    this.changeModal = true;
  }

  resetImageTracking() {
    // Reset all image tracking properties
    this.oldCourseImage = '';
    this.newCourseImage = '';
    this.oldInstituteAvatar = '';
    this.newInstituteAvatar = '';
    this.oldInstructorAvatars = [];
    this.newInstructorAvatars = [];
    this.oldDemoVideoThumbnails = [];
    this.newDemoVideoThumbnails = [];

    // Reset selected files
    this.selectedCourseImage = null;
    this.selectedInstituteAvatar = null;
    this.selectedInstructorAvatars = [];
    this.selectedDemoVideoThumbnails = [];
  }

  addInstructor() {
    if (!Array.isArray(this.payloadData.instructor)) {
      this.payloadData.instructor = [];
    }
    this.payloadData.instructor.push({
      instructorAvatar: '',
      instructorName: '',
      experience: null,
    });
  }

  removeInstructor(index: number) {
    this.payloadData.instructor.splice(index, 1);
  }

  addInclusion() {
    if (!Array.isArray(this.payloadData.inclusion)) {
      this.payloadData.inclusion = [];
    }
    this.payloadData.inclusion.push({ icon: '', text: '' });
  }

  removeInclusion(index: number) {
    this.payloadData.inclusion.splice(index, 1);
  }

  addDemoVideo() {
    if (!Array.isArray(this.payloadData.demoVideo)) {
      this.payloadData.demoVideo = [];
    }
    this.payloadData.demoVideo.push({
      name: '',
      category: '',
      link: '',
      image: '',
    });
  }

  removeDemoVideo(index: number) {
    this.payloadData.demoVideo.splice(index, 1);
  }

  addCoupon() {
    if (!Array.isArray(this.payloadData.coupon)) {
      this.payloadData.coupon = [];
    }
    this.payloadData.coupon.push({ type: '', value: null });
  }

  removeCoupon(index: number) {
    this.payloadData.coupon.splice(index, 1);
  }

  addFaq() {
    if (!Array.isArray(this.payloadData.faqs)) {
      this.payloadData.faqs = [];
    }
    this.payloadData.faqs.push({ question: '', answer: '' });
  }

  removeFaq(index: number) {
    this.payloadData.faqs.splice(index, 1);
  }

  addAdditionalInfo() {
    if (!Array.isArray(this.payloadData.additionalDescription)) {
      this.payloadData.additionalDescription = [];
    }
    this.payloadData.additionalDescription.push({
      type: '',
      icon: '',
      text: '',
    });
  }

  removeAdditionalInfo(index: number) {
    this.payloadData.additionalDescription.splice(index, 1);
  }

  courseStatus(course: any, action: string) {
    if (confirm('Are you sure you want to the ' + action + ' the course? ')) {
      if (action === 'publish') {
        course.isPublished = true;
      } else if (action === 'unpublish') {
        course.isPublished = false;
      }
      this.coursesService
        .courseStatus(course._id, course.isPublished)
        .subscribe(
          () => {
            this.getAllCourses(); // This will also call filterDataByType()
          },
          (err) => {
            console.error('Error updating course status:', err);
          }
        );
    }
  }

  onSaveChanges() {
    // Convert category/subcategory to string arrays before saving
    if (Array.isArray(this.payloadData.category)) {
      this.payloadData.category = this.payloadData.category.map((c: any) =>
        typeof c === 'string' ? c : c.name
      );
    }
    if (Array.isArray(this.payloadData.subcategory)) {
      this.payloadData.subcategory = this.payloadData.subcategory.map(
        (s: any) => (typeof s === 'string' ? s : s.name)
      );
    }

    // Use single endpoint for both create and update
    // Backend handles the logic: if _id exists, update; if not, create new
    this.coursesService
      .saveCourseDetails(this.payloadData._id || '', this.payloadData)
      .subscribe(
        (res) => {
          this.changeModal = false;
          this.getAllCourses(); // This will also call filterDataByType()
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: this.payloadData._id
              ? 'Course updated successfully!'
              : 'Course created successfully!',
          });
        },
        (err) => {
          console.error('Error saving course details:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to save course. Please try again.',
          });
        }
      );
  }

  onCloseModal() {
    this.changeModal = false;
    this.payloadData = {};
    this.resetImageTracking();
  }

  isSaveDisabled(): boolean {
    // Required fields for add/edit - using printOrdersColumns fields except isPublished, coupon, and action
    const requiredFields = [
      'title',
      'description',
      'code',
      'type',
      'variant',
      'courseImage',
      'instructor',
      'instituteAvatar',
      'instituteName',
      'instituteCode',
      'rating',
      'lesson',
      'lessonType',
      'duration',
      'durationType',
      'price',
      'category',
      'subcategory',
      'inclusion',
      'additionalDescription',
      'demoVideo',
      'link',
      'faqs',
    ];

    // Helper function to check if a value is empty
    const isEmpty = (value: any): boolean => {
      if (value === undefined || value === null) return true;
      if (typeof value === 'string') return value.trim() === '';
      if (Array.isArray(value)) return value.length === 0;
      if (typeof value === 'object') {
        // For objects, check if they have any non-empty properties
        return (
          Object.keys(value).length === 0 ||
          Object.values(value).every((v) => isEmpty(v))
        );
      }
      return false;
    };

    // Check for empty required fields
    for (const field of requiredFields) {
      const value = this.payloadData[field];
      if (isEmpty(value)) {
        return true;
      }
    }

    // Validate course code is required and valid
    if (
      !this.payloadData.code ||
      !this.isValidCourseCode(this.payloadData.code)
    ) {
      return true;
    }

    // Edit mode: check if any value has changed
    if (this.popupName === 'Edit Item' && this.payloadData._id) {
      const original = this.allCourses.find(
        (c) => c._id === this.payloadData._id
      );
      if (!original) return true;

      // If all fields are the same, disable save
      let changed = false;
      for (const field of requiredFields) {
        const originalValue = original[field];
        const currentValue = this.payloadData[field];

        // Deep comparison for objects and arrays
        if (JSON.stringify(originalValue) !== JSON.stringify(currentValue)) {
          changed = true;
          break;
        }
      }
      if (!changed) return true;
    }

    return false;
  }
}
