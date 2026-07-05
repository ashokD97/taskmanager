import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URLS } from '../constants/url.constant';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  constructor(private http: HttpClient) {}

  searchUser(queryText: string, libraryId: string): Observable<any> {
    return this.http.post(URLS.searchUser, { queryText, libraryId });
  }

  sendNotification(userId: number, category: string) {
    return this.http.post(URLS.sendNotification, { userId, category });
  }

  sendBulkNotifications(data: any) {
    return this.http.post(URLS.sendBulkNotifications, data);
  }
}
