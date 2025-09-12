import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RestockData, SuccessRestockResponse, InvoiceData, SuccessInvoiceResponse } from '../../models/restock.model';
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class RestocksApi {
  private baseUrl = environment.apiUrl + "/restocks"
  constructor(private http: HttpClient) { }
  // Restock endpoints
  //New Restock
  createRestock(restockData: RestockData): Observable<SuccessRestockResponse> {
    return this.http.post<SuccessRestockResponse>(`${this.baseUrl}`, restockData);
  }
  createInvoice(invoiceData: InvoiceData): Observable<SuccessInvoiceResponse>{
    return this.http.post<SuccessInvoiceResponse>(`${this.baseUrl}/invoices`, invoiceData);
  }




}
