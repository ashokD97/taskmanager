import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ADMIN_URLS, URLS } from '../constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  constructor(private http: HttpClient) {}

  getLibraryDetails(libraryId: string) {
    return this.http.post(ADMIN_URLS.getLibraryDetails, {
      libraryId,
    });
  }

  addSlot(data: any) {
    return this.http.post(ADMIN_URLS.addSlot, data);
  }

  editSlot(data: any) {
    return this.http.post(ADMIN_URLS.editSlot, data);
  }

  enableSlot(data: any) {
    return this.http.post(ADMIN_URLS.enableSlot, data);
  }

  disableSlot(data: any) {
    return this.http.post(ADMIN_URLS.disableSlot, data);
  }

  getSeatPrices(libraryId: string) {
    return this.http.get(ADMIN_URLS.getSeatPrices + libraryId);
  }

  setSeatPrices(data: any) {
    return this.http.post(ADMIN_URLS.setSeatPrices, data);
  }

  removeSeatOverride(data: any) {
    return this.http.post(ADMIN_URLS.removeSeatSlot, data);
  }

  saveLibraryCharges(data: any) {
    return this.http.post(ADMIN_URLS.saveLibraryCharges, data);
  }

  getLibraryCharges(libraryId: string) {
    return this.http.get(ADMIN_URLS.saveLibraryCharges + libraryId);
  }

  getPartnerSubscriptions() {
    return this.http.get(ADMIN_URLS.getPartnerSubscriptions);
  }

  addBusiness(data: {
    name: string;
    category: string;
    numberOfSeats?: number;
  }) {
    return this.http.post(ADMIN_URLS.addBusiness, data);
  }
}
