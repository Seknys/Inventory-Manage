import { Injectable } from '@angular/core';
import { AnalyticsApi } from '../api/analytics';
import { Observable } from 'rxjs';
import { ReportResponse } from '../../models/analytics.model';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  constructor(private analyticsApi: AnalyticsApi) { }
  //analytics Methods 
  getSummaryAnalytics(filter: { dateMin?: string; dateMax?: string; excludeEmpty?: boolean }): Observable<ReportResponse> {
    return this.analyticsApi.getSummary(filter);
  }



}
