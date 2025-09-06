import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RestocksApi } from '../api/restocks';
import { RestockData, SuccessRestockResponse } from '../../models/restock.model';

@Injectable({
  providedIn: 'root'
})
export class RestocksService {
  constructor(private restocksApi: RestocksApi) { }
  //Restock methods
  createRestock(restockData: RestockData): Observable<SuccessRestockResponse> {
    return this.restocksApi.createRestock(restockData)
  }

}
