import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SCHOOL_URLS } from '../../../shared/constants/url.constant';
import { CreateStaffPayload, Staff, UpdateStaffPayload } from './staff.model';

export interface StaffListResponse {
  success: boolean;
  staff: Staff[];
}

export interface StaffResponse {
  success: boolean;
  staff: Staff;
}

export interface CreateStaffResponse {
  success: boolean;
  staffId: number;
}

export interface MutationResponse {
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class StaffService {
  constructor(private http: HttpClient) {}

  getStaffList(schoolId: number): Observable<StaffListResponse> {
    return this.http.get<StaffListResponse>(
      `${SCHOOL_URLS.listStaff}${schoolId}`,
    );
  }

  getStaffById(staffId: number): Observable<StaffResponse> {
    return this.http.get<StaffResponse>(`${SCHOOL_URLS.getStaff}${staffId}`);
  }

  createStaff(data: CreateStaffPayload): Observable<CreateStaffResponse> {
    return this.http.post<CreateStaffResponse>(SCHOOL_URLS.createStaff, data);
  }

  updateStaff(
    staffId: number,
    data: UpdateStaffPayload,
  ): Observable<MutationResponse> {
    return this.http.put<MutationResponse>(
      `${SCHOOL_URLS.updateStaff}${staffId}`,
      data,
    );
  }

  deleteStaff(staffId: number): Observable<MutationResponse> {
    return this.http.delete<MutationResponse>(
      `${SCHOOL_URLS.deleteStaff}${staffId}`,
    );
  }
}
