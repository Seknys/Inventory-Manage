import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReportResponse } from '../../models/analytics.model';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsApi {
  private baseUrl = environment.apiUrl + "/analytics-summary";


  constructor(private http: HttpClient) { }
  getSummary(): Observable<ReportResponse> {
    return this.http.get<ReportResponse>(`${this.baseUrl}`)
  }

}
