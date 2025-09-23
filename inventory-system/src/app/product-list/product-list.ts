import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../models/product.model';
import { FormsModule } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Router } from '@angular/router';
import { ProductsService } from '../services/inventory/products';
import { FloatLabel } from 'primeng/floatlabel';
import { InputNumber } from 'primeng/inputnumber';
import { ButtonGroupModule } from 'primeng/buttongroup';
import { RestockData } from '../models/restock.model';
import { RestocksService } from '../services/inventory/restocks';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { IvaPipe } from "../pipes/iva-pipe";
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { TagModule } from 'primeng/tag';

interface Column {
  field: string;
  header: string;
  customExportHeader?: string;
}

interface ExportColumn {
  title: string;
  dataKey: string;
}
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule,
    ButtonModule,
    FormsModule,
    ButtonGroupModule,
    TableModule,
    Dialog,
    FloatLabel,
    Toast,
    DatePickerModule,
    InputIconModule,
    IconFieldModule,
    InputTextModule,
    InputNumber, IvaPipe, TagModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
  providers: [MessageService]
})
export class ProductList implements OnInit {
  products: Product[] = [];
  restockAux: RestockData | null = null;
  selectedCuantity: number | null = null;
  selectedProductName: string | null = null;
  exportColumns!: ExportColumn[];
  cols!: Column[];
  loading: boolean = false;
  error: string | null = null;
  visibleDialog: boolean = false;
  visibleDialogSell: boolean = false;
  unit: boolean = true;
  packageUnits: number = 6;
  packageSize: number = 1;
  dateSelected: Date = new Date();

  constructor(
    private productService: ProductsService,
    private restocksService: RestocksService,
    private router: Router,
    private messageService: MessageService
  ) { }
  ngOnInit(): void {
    this.loadProducts();
    this.cols = [
      { field: 'name', header: 'Nombre del Producto' },
      { field: 'current_quantity', header: 'Cantidad Acutal' },
      { field: 'price_sell', header: 'Precio de venta' },
      { field: 'price_buy', header: 'Precio de compra' },
      { field: 'category', header: 'Categoría' },
      // { field: "investment", header: "Inversión" },

      { field: 'actions', header: 'Acciones', customExportHeader: " Not actions provied" }

    ];
    this.exportColumns = this.cols.map((col) => ({ title: col.header, dataKey: col.field }));
  }
  loadProducts(): void {
    this.loading = true;
    this.error = null;

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;

        console.log('Products loaded:', products);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.error = 'Failed to load products. Please try again.';
        this.loading = false;
      }
    });
  }
  editProduct(id: string): void {
    this.router.navigate(['/edit-product', id]);
  }

  deleteProduct(id: string): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.loading = true;

      this.productService.toggleProduct(id).subscribe({
        next: () => {
          // Remove the product from local array without full reload
          this.products = this.products.filter(p => p.id !== id);
          this.loading = false;
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          this.error = 'Failed to delete product. Please try again.';
          this.loading = false;
        }
      });
    }
  }
  setUnit(value: boolean): void {
    this.unit = value;
  }


  showDialog(product: Product): void {

    this.visibleDialog = true;
    this.selectedProductName = product.name;
    this.restockAux = {
      product_id: product.id!,
      quantity: 1,
      unit_cost: +product.price_buy, // Default to product's purchase price
      unit_price: +product.price_sell, // Default to product's selling price
      supplier: null,
      date: null,
      is_iva: product.is_iva,
      total_cost: product.price_buy

    };
  }
  showDialogSell(product: Product): void {
    this.visibleDialogSell = true;
    this.selectedCuantity = product.current_quantity;

    this.selectedProductName = product.name;
    this.restockAux = {
      product_id: product.id!,
      quantity: 1,
      unit_cost: +product.price_buy, // Default to product's purchase price
      unit_price: +product.price_sell, // Default to product's selling price
      supplier: null,
      date: null,
      is_iva: product.is_iva

    };
  }
  onSell(): void {
    if (this.restockAux) {
      if (!this.unit) {
        this.restockAux.quantity = this.packageUnits * this.packageSize
      }
      this.restockAux.date = this.dateSelected.toISOString()
      this.productService.sellProduct({ product_id: this.restockAux.product_id, quantity: this.restockAux.quantity, date_added: this.restockAux.date }).subscribe({
        next: (res) => {
          console.log('Sell successful:', res);
          this.visibleDialogSell = false;
          this.restockAux = null;
          this.selectedProductName = null;
          this.loadProducts(); // Refresh product list to show updated quantity
          this.showSuccess("Producto vendido con éxito");

        },
        error: (error) => {
          console.error('Error selling product:', error);
          this.error = 'Failed to sell product. Please try again.';
        }
      });
    }
  }
  onSellAll(): void {
    if (this.restockAux && this.selectedCuantity) {
      this.restockAux.quantity = this.selectedCuantity
      this.restockAux.date = this.dateSelected.toISOString()
      this.productService.sellProduct({ product_id: this.restockAux.product_id, quantity: this.restockAux.quantity, date_added: this.restockAux.date }).subscribe({
        next: (res) => {
          console.log('Sell successful:', res);
          this.visibleDialogSell = false;
          this.restockAux = null;
          this.selectedProductName = null;
          this.loadProducts(); // Refresh product list to show updated quantity
          this.showSuccess("Producto vendido con éxito");

        },
        error: (error) => {
          console.error('Error selling product:', error);
          this.error = 'Failed to sell product. Please try again.';
        }
      });
    }
  }

  onRestock(): void {
    if (this.restockAux) {

      if (!this.unit) {
        this.restockAux.quantity = this.packageUnits * this.packageSize
      }
      this.restockAux.date = this.dateSelected.toISOString()

        ;


      this.restocksService.createRestock(this.restockAux).subscribe({
        next: (res) => {
          //console.log('Restock successful:', res);
          this.visibleDialog = false;
          this.restockAux = null;
          this.selectedProductName = null;
          this.loadProducts(); // Refresh product list to show updated quantity
          this.showSuccess("Producto reabastecido con éxito");

        },
        error: (error) => {
          console.error('Error creating restock:', error);
          this.error = 'Failed to create restock. Please try again.';
        }
      });

    }
  }
  showSuccess(mess: string) {
    this.messageService.add({ severity: 'success', summary: 'Exito', detail: mess });
  }

  updateCosts(
    fieldChanged: 'C' | 'PU' | 'PT',
    event: any, // el evento del input
  ): void {

    const value = Number(event.value);
    if (isNaN(value)) return;


    const target: RestockData | null = this.restockAux

    if (!target) return;

    let quantity: number = target.quantity;;
    let unitCost: number = target.unit_cost;




    switch (fieldChanged) {
      case 'C':
        target.quantity = value;
        quantity = value;
        if (unitCost > 0) target.total_cost = quantity * unitCost;
        break;

      case 'PU':

        target.unit_cost = value;

        unitCost = value;
        if (quantity > 0) target.total_cost = quantity * unitCost;
        break;

      case 'PT':
        target.total_cost = value;
        if (quantity > 0) {
          target.unit_cost = value / quantity;
        }
        break;
    }

  }

  // retry(): void {
  //   this.loadProducts();
  // }
}