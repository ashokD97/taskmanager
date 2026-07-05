import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SCHOOL_URLS } from '../constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class SchoolAttendanceService {
  constructor(private http: HttpClient) {}

  markAttendance(data: any): Observable<any> {
    return this.http.post(SCHOOL_URLS.markAttendance, data);
  }

  getAttendanceBySection(
    classId: any,
    sectionId: any,
    date: string,
  ): Observable<any> {
    return this.http.get(
      `${SCHOOL_URLS.getAttendanceBySection}${classId}/${sectionId}?date=${date}`,
    );
  }

  getAttendanceInsights(schoolId: any, date: string): Observable<any> {
    return this.http.get(
      `${SCHOOL_URLS.getAttendanceInsights}${schoolId}?date=${date}`,
    );
  }

  getStaffAttendance(schoolId: any, date: string): Observable<any> {
    return this.http.get(
      `${SCHOOL_URLS.getStaffAttendance}${schoolId}?date=${date}`,
    );
  }

  listClasses(schoolId: any): Observable<any> {
    return this.http.get(`${SCHOOL_URLS.listClasses}${schoolId}`);
  }

  listSections(classId: any): Observable<any> {
    return this.http.get(`${SCHOOL_URLS.listSections}${classId}`);
  }
}
