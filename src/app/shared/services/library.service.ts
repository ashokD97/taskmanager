import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PRINT_FILE_URL, URLS } from '../constants/url.constant';
import { Observable, of } from 'rxjs';
import {
  ILibraryDetails,
  IPaymentHistroy,
  ISubscription,
  ISubscriptionExpiring,
} from '../constants/interface';

@Injectable({
  providedIn: 'root',
})
export class LibraryService {
  constructor(private http: HttpClient) {}

  getLibraryDetails(libraryId: string) {
    return this.http.post<ILibraryDetails[]>(URLS.libraryDetails, {
      libraryId,
    });
  }

  updateLibraryDetails(libraryDetails: any) {
    return this.http.post<any>(URLS.updateLibraryDetails, libraryDetails);
  }

  getSubscription(libraryId: string, active?: boolean) {
    return this.http.post<ISubscription[]>(URLS.subscription, {
      libraryId,
      active,
    });
  }

  getExpiringSubscription(libraryId: string) {
    return this.http.post<ISubscriptionExpiring[]>(URLS.expiringSubscription, {
      libraryId,
    });
  }

  getPaymentHistory(libraryId: string, allRecords?: boolean) {
    return this.http.post<IPaymentHistroy[]>(URLS.paymentHistory, {
      libraryId,
      allRecords,
    });
  }

  getSlots(libraryId: string) {
    return this.http.get<any[]>(URLS.getSlots + libraryId);
  }

  disableSubscription(libraryId: string, subscriptionId: number) {
    return this.http.post(URLS.disableSubscription, {
      libraryId,
      subscriptionId,
    });
  }

  createSubscription(createSubscriptionPayload: any) {
    return this.http.post(URLS.createSubscription, createSubscriptionPayload);
  }

  getLibraryImages(libraryId: string) {
    return this.http.get<any[]>(URLS.getLibraryImages + libraryId);
  }

  changeSubscriptionStartDate(data: any) {
    return this.http.post<any>(URLS.changeSubscriptionStartDate, data);
  }

  getPrintOrders(libraryId: string): Observable<any> {
    return this.http.get(URLS.getPrintOrders + libraryId);
  }

  getPrintSettings(libraryId: string): Observable<any> {
    return this.http.get(URLS.getPrintSettings + libraryId);
  }

  updatePrintSettings(payload: any): Observable<any> {
    return this.http.post(URLS.updatePrintSettings, payload);
  }

  getDashboardStats(libraryId: string): Observable<any> {
    return this.http.get(URLS.getDashboardStats + libraryId);
  }

  downloadPDF(payload: any): Observable<Blob> {
    return this.http.post(PRINT_FILE_URL + URLS.downloadPDF, payload, {
      responseType: 'blob',
    });
  }

  changePrintOrdersStatus(payload: any): Observable<any> {
    return this.http.post(URLS.changePrintOrdersStatus, { payload });
  }

  getCustomRegistrationData(data: any): Observable<any> {
    return this.http.post(URLS.getCustomRegistrationData, data);
  }

  changeSeat(data: any): Observable<any> {
    return this.http.post(URLS.changeSeat, data);
  }

  saveSeatNote(payload: any): Observable<any> {
    return this.http.post(URLS.saveSeatNote, payload);
  }

  getSubscriptionsBySeat(payload: any): Observable<any> {
    return this.http.post(URLS.getSubscriptionsBySeat, payload);
  }

  getSeatNotes(libraryId: string): Observable<any[]> {
    return this.http.post<any[]>(URLS.getSeatNotes, { libraryId });
  }

  deleteSeatNote(payload: {
    _id: string | number;
    libraryId: string | number;
  }): Observable<any> {
    return this.http.post(URLS.deleteSeatNote, payload);
  }

  getUserSessionsByIds(data: any): Observable<any> {
    return this.http.post(URLS.getUserSessionsByIds, data);
  }

  updateBlockStatus(data: any): Observable<any> {
    return this.http.post(URLS.updateBlockStatus, data);
  }

  getExpiredUnreservedSubscriptions(libraryId: string) {
    return this.http.post<ISubscription[]>(
      URLS.expiredUnreservedSubscriptions,
      {
        libraryId,
      },
    );
  }

  getSubscriptionDetails(data: any): Observable<any> {
    return this.http.post(URLS.getSubscriptionDetails, data);
  }

  getLibraryDiscount(data: any): Observable<any> {
    return this.http.post(URLS.getLibraryDiscounts, data);
  }

  editLibraryDiscount(data: any): Observable<any> {
    return this.http.post(URLS.editLibraryDiscount, data);
  }

  getSeatData(libraryId: any): Observable<any> {
    return this.http.get(PRINT_FILE_URL + URLS.getSeatData + libraryId);
  }

  editLibraryConfig(data: any): Observable<any> {
    return this.http.post(URLS.editLibraryConfig, data);
  }

  getComplaints(libraryId: string): Observable<any> {
    return this.http.get(URLS.getComplaints + libraryId);
  }

  updateComplaintStatus(complaintId: string, status: string): Observable<any> {
    return this.http.post(URLS.updateComplaintStatus, { complaintId, status });
  }

  updatePayment(orderId: string, payment_amount: string): Observable<any> {
    return this.http.post(URLS.updatePayment, { orderId, payment_amount });
  }
}
