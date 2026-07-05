import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ADMIN_URLS, URLS } from '../constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  constructor(private http: HttpClient) {}

  getNotificationLogs() {
    return this.http.get<any[]>(URLS.getNotificationsLogs);
  }

  calculateRecipients(data: any) {
    return this.http.post(URLS.calculateRecipients, data);
  }

  searchUsers(queryText: string) {
    return this.http.post(ADMIN_URLS.searchUsersForNotifications, {
      queryText,
    });
  }

  searchLibraries(queryText: string, all?: boolean) {
    return this.http.post(ADMIN_URLS.searchLibrariesForNotifications, {
      queryText,
      all,
    });
  }

  sendNotification(data: any) {
    return this.http.post(URLS.sendNotification, data);
  }

  sendBulkNotifications(data: any) {
    return this.http.post(URLS.sendBulkNotifications, data);
  }

  getTemplates(activeOnly?: boolean) {
    const url = activeOnly
      ? `${URLS.getTemplates}?activeOnly=true`
      : URLS.getTemplates;
    return this.http.get<any>(url);
  }

  addTemplate(data: any) {
    return this.http.post(URLS.addTemplate, data);
  }

  editTemplate(id: string, data: any) {
    return this.http.put(`${URLS.editTemplate}${id}`, data);
  }

  deleteTemplate(id: string) {
    return this.http.delete(`${URLS.deleteTemplate}${id}`);
  }

  partnerNotificationLogs(partnerId: string | number) {
    return this.http.get<any[]>(URLS.partnerNotificationsLogs + partnerId);
  }

  addPartnerNotification(data: any) {
    return this.http.post<any[]>(URLS.addPartnerNotification, data);
  }

  updatePartnerNotificationStatus(id: string, status: boolean) {
    return this.http.post(URLS.updatePartnerNotificationStatus, { id, status });
  }
}
