import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SCHOOL_URLS } from '../../../shared/constants/url.constant';
import {
  CreateStudentPayload,
  CreateStudentResponse,
  EnrollStudentPayload,
  EnrollStudentResponse,
  StudentListResponse,
} from './student.model';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  constructor(private http: HttpClient) {}

  getStudentList(schoolId: number): Observable<StudentListResponse> {
    return this.http.get<StudentListResponse>(
      `${SCHOOL_URLS.listStudents}${schoolId}`,
    );
  }

  createStudent(data: CreateStudentPayload): Observable<CreateStudentResponse> {
    return this.http.post<CreateStudentResponse>(
      SCHOOL_URLS.createStudent,
      data,
    );
  }

  enrollStudent(data: EnrollStudentPayload): Observable<EnrollStudentResponse> {
    return this.http.post<EnrollStudentResponse>(
      SCHOOL_URLS.enrollStudent,
      data,
    );
  }
}
