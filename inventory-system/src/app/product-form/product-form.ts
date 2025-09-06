import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { FloatLabel } from 'primeng/floatlabel';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { AutoCompleteSelectEvent } from 'primeng/autocomplete';
import { CheckboxModule } from 'primeng/checkbox';
import { Category, Product } from '../models/product.model';
import { MessageModule } from 'primeng/message';



import { ProductsService } from '../services/inventory/products';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    InputNumberModule,
    ButtonModule,
    CardModule, FloatLabel, AutoCompleteModule, CheckboxModule, MessageModule
  ],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss'
})
export class ProductForm {

  categories: Category[] = [];         // todas las categorías (desde API)
  filteredCategories: Category[] = []; // sugerencias filtradas
  selectedCategory?: Category;
  price_total_buy: number = 0;


  product: Product = {
    id: null,
    name: '',
    current_quantity: 1,
    price_buy: 0,
    price_sell: 0.01,
    is_iva: true
  };
  unit: boolean = true;
  packageUnits: number = 6;
  packageSize: number = 1;
  isFromBill: boolean = false
  isEditMode = false;
  formTitle = 'Nuevo producto';
  loading = false;
  saving = false;
  messages: any = null;

  constructor(
    private productService: ProductsService,
    private router: Router,
    private route: ActivatedRoute
  ) { }
  ngOnInit(): void {

    this.loadCategories();
    // Check if we're in edit mode (URL has an ID parameter)
    const productId = this.route.snapshot.paramMap.get('id');
    const productType = this.route.snapshot.paramMap.get("bill")


    if (productId) {
      // Edit mode
      this.isEditMode = true;
      this.formTitle = 'Editar producto';
      this.loadProduct(productId);
    }
    // If no ID in URL, it's add mode (default values already set)
    if (productType) {
      this.isFromBill = true
      this.product.current_quantity = 0

    }
  }


  searchCategory(event: any): void {
    const query = event.query.toLowerCase();
    this.filteredCategories = this.categories.filter(c =>
      c.name.toLowerCase().includes(query)
    );
  }
  onCategorySelect(event: AutoCompleteSelectEvent): void {
    const category: Category = event.value;
    this.selectedCategory = category;
    this.product.category_id = category.id;

    const ivaExempt = new Set(["Abarrotes", "Medicina"]);
    this.product.is_iva = !ivaExempt.has(category.name);

  }
  loadProduct(productId: string): void {
    this.loading = true;


    this.productService.getProductById(productId).subscribe({
      next: (product) => {
        this.product = { ...product };
        this.selectedCategory = this.categories.find(c => c.id === product.category_id);
        console.log("Selected category:", this.selectedCategory);

        console.log('Product loaded for editing:', product);
        this.loading = false;
      },
      error: (err) => {

        this.messages =
        {
          severity: 'error',
          summary: 'Error',
          detail: err.error.error || 'Ocurrió un error inesperado'
        }
          ;
        this.loading = false;

        // Navigate back to list after a delay
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 2000);
      }
    });
  }
  loadCategories(): void {
    //Implement category loading if needed
    this.productService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;

      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });

  }
  onCantityInput(event: any) {
    if (this.product.current_quantity > 0 && this.product.price_buy) {
      console.log("EVENT: ", event.value)
      console.log("PRODUCT", this.product.price_buy)
      this.price_total_buy = event.value * this.product.price_buy
    }

  }
  onPriceBuyInput(event: any) {

    if (this.product.current_quantity > 0) {
      this.price_total_buy = event.value * this.product.current_quantity;
    } else {
      this.price_total_buy = this.product.current_quantity
    }

  }
  onPriceTotalBuyInput(event: any) {
    // contiene { originalEvent, value }  
    console.log('Nuevo valor:', event.value);
    if (this.product.current_quantity > 0) {
      this.product.price_buy = event.value / this.product.current_quantity;
    }
    else {
      this.product.price_buy = event.value;
    }

  }




  onSubmit(): void {


    this.saving = true;


    const productData = { ...this.product };
    if (!this.unit) {
      productData.current_quantity = this.packageUnits * this.packageSize;

    }




    if (this.isEditMode) {
      // update product
      this.productService.updateProduct(this.product.id!, productData).subscribe({
        next: () => {

          this.messages =
          {
            severity: 'success',
            summary: 'Éxito',
            detail: 'Producto actualizado correctamente'
          }
            ;

          this.saving = false;
          this.router.navigate(['/']);
        },
        error: (err) => {

          this.messages =
          {
            severity: 'error',
            summary: 'Error',
            detail: err.error.error || 'Ocurrió un error inesperado'
          }
            ;

          this.saving = false;
        }
      });

    } else {
      //Add new product 
      this.productService.createProduct(productData).subscribe({
        next: () => {
          this.messages =
          {
            severity: 'success',
            summary: 'Éxito',
            detail: 'Producto creado correctamente'
          };

          this.saving = false;
          if (this.isFromBill) {
            this.router.navigate(['/bill-form']);
          } else {
            this.router.navigate(['/']);
          }

        },
        error: (err) => {

          this.messages =
          {
            severity: 'error',
            summary: 'Error',
            detail: err.error.error || 'Ocurrió un error inesperado'
          }
            ;

          this.saving = false;
        }
      });
    }

    // if (this.isEditMode) {
    //   // Update existing product
    //   this.inventoryService.updateProduct(this.product.id, productData).subscribe({
    //     next: () => {
    //       this.saving = false;
    //       this.router.navigate(['/']);
    //     },
    //     error: (error) => {
    //       console.error('Error updating product:', error);
    //       this.error = 'Failed to update product. Please try again.';
    //       this.saving = false;
    //     }
    //   });
    // } else {
    //   // Add new product
    //   // Remove id for creation (backend will generate it)
    //   const { id, ...productWithoutId } = productData;

    //   this.inventoryService.addProduct(productWithoutId).subscribe({
    //     next: () => {
    //       this.saving = false;
    //       this.router.navigate(['/']);
    //     },
    //     error: (error) => {
    //       console.error('Error adding product:', error);
    //       this.error = 'Failed to add product. Please try again.';
    //       this.saving = false;
    //     }
    //   });
    // }
  }

  setUnit(value: boolean): void {
    this.unit = value;
  }


  cancel(): void {
    this.router.navigate(['/']);
  }

}