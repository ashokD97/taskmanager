import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { URLS } from '../constants/url.constant';
import { environment } from '../../../environments/environment';

declare var Razorpay: any;

@Injectable({
  providedIn: 'root',
})
export class RazorpayService {
  constructor(private http: HttpClient) {}

  getPricing(): Observable<any> {
    return this.http.get(URLS.razorpayPricing);
  }

  createOrder(data: any): Observable<any> {
    return this.http.post(URLS.razorpayCreateOrder, data);
  }

  trialCheck(data: any): Observable<any> {
    return this.http.post(URLS.trialCheck, data);
  }

  activateTrial(data: any): Observable<any> {
    return this.http.post(URLS.activateTrial, data);
  }

  activateSubscription(data: any): Observable<any> {
    return this.http.post(URLS.activateSubscription, data);
  }

  changeSubscriptionStatus(data: any): Observable<any> {
    return this.http.post(URLS.changeSubscriptionStatus, data);
  }

  verifyPayment(data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Observable<any> {
    return this.http.post(URLS.razorpayVerifyPayment, data);
  }

  openCheckout(options: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const razorpayOptions = {
        ...options,
        handler: (response: any) => {
          resolve(response);
        },
        modal: {
          ondismiss: () => {
            reject({ status: 'dismissed' });
          },
        },
      };

      const rzp = new Razorpay(razorpayOptions);
      rzp.open();
    });
  }
}
