import { Injectable } from '@angular/core';
import { ProductsApi } from '../api/products';
import { map, Observable } from 'rxjs';
import { Product, Category, productSell } from '../../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {
  constructor(private productsApi: ProductsApi) { }

  //Product methods
  getProducts(): Observable<Product[]> {
    return this.productsApi.getProducts();
  }
  getProductById(id: string): Observable<Product> {
    return this.productsApi.getProduct(id);
  }
  createProduct(product: Product): Observable<Product> {
    return this.productsApi.createProduct(product).pipe(
      map(response => response.product)
    )
  }
  updateProduct(id: string, product: Product): Observable<void> {
    return this.productsApi.updateProduct(id, product).pipe(
      map(() => { })
    );
  }
  toggleProduct(id: string): Observable<Product> {
    return this.productsApi.toggleProduct(id).pipe(
      map(response => response.product)
    );
  }
  sellProduct(sell: productSell): Observable<void> {
    return this.productsApi.sellProduct(sell).pipe(
      map(() => { })
    );
  }
  //category
  getCategories(): Observable<Category[]> {
    return this.productsApi.getCategories();
  }
  validateProduct(obj: Product): { valid: boolean, message?: any } {
    if (!obj.name?.trim()) {
      return {
        valid: false,
        message: {
          severity: 'error',
          summary: 'Error',
          detail: 'El nombre es requerido.'
        }
      };
    }

    if (obj.current_quantity < 0) {
      return {
        valid: false,
        message: {
          severity: 'error',
          summary: 'Error',
          detail: 'La cantidad no puede ser negativa.'
        }
      };
    }

    if (obj.price_buy <= 0) {
      return {
        valid: false,
        message: {
          severity: 'error',
          summary: 'Error',
          detail: 'El precio de compra debe ser mayor a 0.'
        }
      };
    }

    if (obj.price_sell <= 0) {
      return {
        valid: false,
        message: {
          severity: 'error',
          summary: 'Error',
          detail: 'El PVP debe ser mayor a 0.'
        }
      };
    }

    return { valid: true };
  }



}
