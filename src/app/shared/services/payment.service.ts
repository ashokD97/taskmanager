import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ADMIN_URLS, URLS } from '../constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  constructor(private http: HttpClient) {}

  getPrintOrders(): Observable<any> {
    return this.http.get('/libraries/printOrders/3');
  }

  getPaymentHistory(data: any): Observable<any> {
    return this.http.post(URLS.getPaymentHistoryAll, data);
  }

  getPrintPaymentHistory(data: any): Observable<any> {
    return this.http.post(URLS.getPrintPaymentHistoryAll, data);
  }

  updateSettlement(data: any) {
    return this.http.post(ADMIN_URLS.settlement, data);
  }
}
