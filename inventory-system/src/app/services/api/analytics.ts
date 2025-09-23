import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReportResponse } from '../../models/analytics.model';
import { HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsApi {
  private baseUrl = environment.apiUrl + "/analytics-summary";
  constructor(private http: HttpClient) { }
  getSummary(filter: { dateMin?: string; dateMax?: string; excludeEmpty?: boolean }): Observable<ReportResponse> {
    return this.http.post<ReportResponse>(`${this.baseUrl}`, filter);
  }


}
