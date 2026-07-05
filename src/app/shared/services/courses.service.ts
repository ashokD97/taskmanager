import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URLS } from '../constants/url.constant';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CoursesService {
  constructor(private http: HttpClient) {}

  getAllCourses(): Observable<any> {
    return this.http.get(URLS.getAllCoursesTypes);
  }

  courseStatus(courseId: string, isPublished: boolean): Observable<any> {
    return this.http.put(URLS.updateCourseStatus, {
      courseId,
      isPublished,
    });
  }

  saveCourseDetails(courseId: string, courseData: any): Observable<any> {
    return this.http.post(URLS.saveCourseDetails, { courseId, courseData });
  }
}
