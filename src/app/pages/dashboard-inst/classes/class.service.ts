import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SCHOOL_URLS } from '../../../shared/constants/url.constant';

export interface Class {
  id: number;
  school_id: number;
  name: string;
  academic_year: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Section {
  id: number;
  class_id: number;
  school_id: number;
  name: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class ClassService {
  constructor(private http: HttpClient) {}

  getClasses(
    schoolId: number,
  ): Observable<{ success: boolean; classes: Class[] }> {
    return this.http.get<{ success: boolean; classes: Class[] }>(
      `${SCHOOL_URLS.listClasses}${schoolId}`,
    );
  }

  createClass(data: {
    schoolId: number;
    name: string;
    academic_year: string;
  }): Observable<{ success: boolean; classId: number }> {
    return this.http.post<{ success: boolean; classId: number }>(
      SCHOOL_URLS.createClass,
      data,
    );
  }

  updateClass(
    classId: number,
    data: { name: string; academic_year: string },
  ): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(
      `${SCHOOL_URLS.updateClass}${classId}`,
      data,
    );
  }

  deleteClass(classId: number): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(
      `${SCHOOL_URLS.deleteClass}${classId}`,
    );
  }

  getSections(
    classId: number,
  ): Observable<{ success: boolean; sections: Section[] }> {
    return this.http.get<{ success: boolean; sections: Section[] }>(
      `${SCHOOL_URLS.listSections}${classId}`,
    );
  }

  createSection(data: {
    classId: number;
    name: string;
    schoolId: number;
  }): Observable<{ success: boolean; sectionId: number }> {
    return this.http.post<{ success: boolean; sectionId: number }>(
      SCHOOL_URLS.createSection,
      data,
    );
  }

  updateSection(
    sectionId: number,
    data: { name: string },
  ): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(
      `${SCHOOL_URLS.updateSection}${sectionId}`,
      data,
    );
  }

  deleteSection(sectionId: number): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(
      `${SCHOOL_URLS.deleteSection}${sectionId}`,
    );
  }
}
