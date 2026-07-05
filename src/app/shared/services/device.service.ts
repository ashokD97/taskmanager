import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ADMIN_URLS } from '../constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class DeviceService {
  constructor(private http: HttpClient) {}

  getDevices(params?: Record<string, any>) {
    let url = ADMIN_URLS.getDevices;

    if (params && Object.keys(params).length > 0) {
      const queryString = new URLSearchParams(
        params as Record<string, string>
      ).toString();
      url += `?${queryString}`;
    }

    return this.http.get(url);
  }

  addDevice(data: any) {
    return this.http.post(ADMIN_URLS.addDevice, data);
  }
}
