import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ADMIN_URLS } from '../constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class PartnersService {
  constructor(private http: HttpClient) {}

  getPartners(data: any): Observable<any> {
    return this.http.post(`${ADMIN_URLS.getPartners}`, data);
  }

  partnerPermissions(data: any): Observable<any> {
    return this.http.post(`${ADMIN_URLS.partnerPermissions}`, data);
  }

  addPartner(data: any): Observable<any> {
    return this.http.post(`${ADMIN_URLS.addPartner}`, data);
  }

  enablePartner(data: any): Observable<any> {
    return this.http.post(`${ADMIN_URLS.enablePartner}`, data);
  }

  disablePartner(data: any): Observable<any> {
    return this.http.post(`${ADMIN_URLS.disablePartner}`, data);
  }
}
