import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URLS } from '../constants/url.constant';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  constructor(private http: HttpClient) {}

  getLibraryNames(searchText: string): Observable<any> {
    return this.http.get(`${URLS.getAllLibraryName}${searchText}`);
  }

  getLibraryReviews(libraryId: string): Observable<any> {
    return this.http.get(`${URLS.getLibraryReviews}${libraryId}`);
  }

  getAllLibraryReviews(): Observable<any> {
    return this.http.get(`${URLS.getAllLibraryReviews}`);
  }
}
