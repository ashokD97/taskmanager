import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URLS } from '../constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {
  constructor(private http: HttpClient) {}

  getCheckInData(data: any) {
    return this.http.post(URLS.getCheckInData, data);
  }

  getUserData(data: any) {
    return this.http.post(URLS.getUserData, data);
  }

  getDeviceStatus(libraryId: string) {
    return this.http.get(URLS.getDeviceStatus + libraryId);
  }

  toggleStrictMode(data: any) {
    return this.http.post(URLS.toggleStrictMode, data);
  }
}
