import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, SuccessProductResponse, Category, productSell } from '../../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductsApi {
  private baseUrl = environment.apiUrl + "/products";
  private baseCatUrl = environment.apiUrl + "/categories"


  constructor(private http: HttpClient) { }



  // Product endpoints
  getProducts(): Observable<Product[]> {

    return this.http.get<Product[]>(`${this.baseUrl}`);
  }
  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }
  createProduct(product: Product): Observable<SuccessProductResponse> {
    return this.http.post<SuccessProductResponse>(`${this.baseUrl}`, product);
  }
  updateProduct(id: string, product: Product): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/${id}`, product);
  }

  toggleProduct(id: string): Observable<SuccessProductResponse> {
    return this.http.patch<SuccessProductResponse>(
      `${this.baseUrl}/${id}/toggle-active`,
      {} //empty body cuz no data is needed
    );
  }
  sellProduct(sell: productSell): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/sales`, sell);
  }
  //Category
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseCatUrl}`);
  }



}
