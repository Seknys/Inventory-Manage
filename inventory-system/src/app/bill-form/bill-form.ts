import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToolbarModule } from 'primeng/toolbar';
import { FloatLabel } from 'primeng/floatlabel';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { FormsModule } from '@angular/forms';
import { AutoCompleteSelectEvent } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { ButtonGroupModule } from 'primeng/buttongroup';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { Category, CreateProductOption, Product } from '../models/product.model';
import { ProductsService } from '../services/inventory/products';
import { InvoiceData, RestockBillTotal, RestockData } from '../models/restock.model';
import { DatePickerModule } from 'primeng/datepicker';
import { RestocksService } from '../services/inventory/restocks';
import { RestockFormLine } from '../models/restock.model';
import { RestockStateService } from '../services/inventory/restock-state';
import { Router } from '@angular/router';
import { IvaPipe } from '../pipes/iva-pipe';
import { TagModule } from 'primeng/tag';
import { CheckboxModule } from 'primeng/checkbox';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { EMPTY, BehaviorSubject } from 'rxjs';
import { IvaUtil } from '../../utils/iva.util';

import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';



@Component({
  selector: 'app-bill-form',
  standalone: true,
  imports: [
    ToolbarModule,
    InputTextModule,
    InputNumberModule,
    FormsModule,
    FloatLabel,
    AutoCompleteModule,
    DatePickerModule,
    ButtonModule,
    ButtonGroupModule, ToastModule,
    CommonModule, TagModule, CheckboxModule, IvaPipe],
  providers: [MessageService],

  templateUrl: './bill-form.html',
  styleUrl: './bill-form.scss'
})

export class BillForm implements OnInit {

  dateObj: Date = new Date()
  supplier: string | null = null
  maxDate: Date | undefined;



  billPrices: RestockBillTotal = {
    total: 0,
    subtotal: 0,
    iva: 0

  }
  initialNewProduct: Product = {
    id: null,
    name: "",
    current_quantity: 0,
    price_sell: 0.01,
    price_buy: 0,
    is_iva: true,
    total_cost: 0
  }
  newProductCreated: Product = { ...this.initialNewProduct }
  initialLine: RestockFormLine = {
    is_iva: false,
    product_id: '',
    quantity: 0,
    unit_cost: 0,
    unit_price: 0.01,
    name: null,
    date: '',        // el que pide RestockData
    is_unit: true,   // auxiliar
    total_cost: 0,
    is_selected: false,
    showCreateProduct: false
  }

  lines: RestockFormLine[] = [];
  categories: Category[] = [];
  selectedCategory: Category | null = null;
  filteredCategories: Category[] = [];



  products: Product[] = [];
  filteredProducts: CreateProductOption[] = [];


  dateSelected: Date = new Date();
  unit: boolean = true;
  bill: string = "Bill"
  messages: any = null;



  constructor(
    private productService: ProductsService,
    private restockService: RestocksService,
    private restockStateService: RestockStateService,

    private messageService: MessageService
  ) { }



  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    this.restockStateService.lines$.subscribe(lines => {
      //console.log("NGONINIT LINES:", lines)
      this.lines = lines;
      this.calculateBillPrices(lines);
    });
    this.maxDate = new Date();


  }
  loadProducts(): void {

    this.productService.getProducts().subscribe({
      next: (products) => {


        this.products = products;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        //this.error = 'Failed to load products. Please try again.';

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
  searchCategory(event: any): void {
    const query = event.query.toLowerCase();
    this.filteredCategories = this.categories.filter(c =>
      c.name.toLowerCase().includes(query)
    );
  }
  onCategorySelect(event: AutoCompleteSelectEvent): void {
    const category: Category = event.value;
    this.selectedCategory = category;
    this.newProductCreated.category_id = category.id;

    const ivaExempt = new Set(["Abarrotes", "Medicina"]);
    this.newProductCreated.is_iva = !ivaExempt.has(category.name);

  }
  // newProduct(): void {
  //   this.restockStateService.setLines(this.lines);
  //   this.router.navigate(['/add-product/', this.bill]);



  // }

  // searchProduct(event: any): void {
  //   const query = event.query.toLowerCase();
  //   // this.filteredProducts = this.products.filter(c =>
  //   //   c.name.toLowerCase().includes(query)
  //   // );
  //   this.filteredProducts = this.products.filter(p => {


  //     const alreadySelected = this.lines.some(line => line.product_id === p.id);

  //     return p.name.toLowerCase().includes(query) && !alreadySelected;

  //   });
  //   this.filteredProducts.push({ ...this.initialNewProduct, name: `➕ Crear "${event.query}"`, nameAux: event.query, isCreateOption: true });
  // }
  searchProduct(event: any): void {
    const query = (event.query || '').trim().toLowerCase();

    if (!query) {
      // Si no hay texto, mostramos todos los productos no seleccionados
      this.filteredProducts = this.products.filter(p =>
        !this.lines.some(line => line.product_id === p.id)
      );
      return;
    }

    // Filtrar coincidencias
    const filteredExisting = this.products.filter(p =>
      p.name.toLowerCase().includes(query)
    );

    // // Productos ya seleccionados
    // const alreadySelected = filteredExisting.filter(p =>
    //   this.lines.some(line => line.product_id === p.id)
    // );

    // // Lista base de sugerencias
    // this.filteredProducts = filteredExisting.filter(p =>
    //   !alreadySelected.includes(p)
    // );
    // Excluir ya seleccionados
    this.filteredProducts = filteredExisting.filter(p =>
      !this.lines.some(line => line.product_id === p.id)
    );

    // Verificar si hay coincidencia exacta en todos los productos
    //   const exactMatchProduct = this.products.find(p => p.name.toLowerCase() === query);

    //   if (exactMatchProduct) {
    //     // Caso: coincidencia exacta
    //     if (this.lines.some(line => line.product_id === exactMatchProduct.id)) {
    //       // Ya está seleccionado → mostrar aviso
    //       this.filteredProducts.push({
    //         ...this.initialNewProduct,
    //         name: `⚠ Producto ya seleccionado`,
    //         isSelectedNotice: true
    //       });
    //     }
    //     // Si hay exact match pero no está seleccionado, no hacemos nada extra
    //   } else {
    //     // Caso: no hay coincidencia exacta → ofrecer crear
    //     this.filteredProducts.push({
    //       ...this.initialNewProduct,
    //       name: `➕ Crear "${event.query}"`,
    //       nameAux: event.query,
    //       isCreateOption: true
    //     });
    //   }
    // }
    // Verificar coincidencia exacta
    const exactMatchProduct = this.products.find(p => p.name.toLowerCase() === query);
    const isAlreadySelected = exactMatchProduct
      ? this.lines.some(line => line.product_id === exactMatchProduct.id)
      : false;

    if (exactMatchProduct && isAlreadySelected) {
      // Ya seleccionado → mostrar aviso
      this.filteredProducts.push({
        ...this.initialNewProduct,
        name: `⚠ Producto ya seleccionado`,
        isSelectedNotice: true
      });
    }

    if (!exactMatchProduct) {
      // No hay coincidencia exacta → ofrecer crear
      this.filteredProducts.push({
        ...this.initialNewProduct,
        name: `➕ Crear "${event.query}"`,
        nameAux: event.query,
        isCreateOption: true
      });
    }
  }



  // TRY THIS 

  onProductSelect(event: AutoCompleteSelectEvent, index: number): void {

    if (event.value.isCreateOption) {

      const rawName = event.value.nameAux ?? '';
      this.onCreateNewProduct(rawName, index);
      return

    }
    if (event.value.isSelectedNotice) {
      //  this.lines[index].name = ''; // limpia el input
      console.log("CLEAR??")
      return
    }
    const priceBuy = Number(event.value.price_buy) || 0;
    const priceSell = Number(event.value.price_sell) || 0;


    this.restockStateService.updateLine(index, {
      product_id: event.value.id,
      quantity: 1,
      unit_cost: priceBuy,
      unit_price: priceSell,
      date: null,
      name: event.value.name,
      is_unit: true,
      total_cost: Number(priceBuy.toFixed(2)),
      is_selected: true,
      is_iva: event.value.is_iva,
      showCreateProduct: false
    });
  }

  onPriceBuyChange(valueWithIva: number, isNew: boolean, index?: number): void {
    console.log("VALUE WITH IVA: ", valueWithIva)

    let normalized: number = 0;

    //const normalized = IvaUtil.removeIva(valueWithIva, this.newProductCreated.is_iva);

    // Ahora en memoria siempre tenemos el valor sin IVA
    // this.newProductCreated.price_buy = normalized;
    // console.log("INDEX:?? : ", index)

    // Recalcular el total usando el valor limpio
    if (isNew) {
      normalized = IvaUtil.removeIva(valueWithIva, this.newProductCreated.is_iva);
      //this.newProductCreated.price_buy = normalized;
      console.log("NEW PRODUCT PRICE BUY: ", normalized)
      //this.newProductCreated.total_cost = normalized * this.newProductCreated.current_quantity;
      // Actualizar la línea en el estado
      this.updateCosts('PU', { value: normalized }, isNew);
    } else {
      const line = this.lines[index!];
      normalized = IvaUtil.removeIva(valueWithIva, line.is_iva);
      //line.unit_cost = normalized;
      // Actualizar la línea en el estado
      this.updateCosts('PU', { value: normalized }, isNew, index);
    }

  }



  // updateCosts(
  //   fieldChanged: 'C' | 'PU' | 'PT',
  //   event: any, // USE THE REAL INTERFACE
  //   isNew: boolean,
  //   index?: number,

  // ): void {
  //   let value: number = event.value;


  //   if (value == null) return;
  //   const target: Product | RestockFormLine = isNew
  //     ? this.newProductCreated
  //     : this.lines[index!];


  //   let quantity: number;
  //   let unitCost: number;
  //   let totalCost: number = target.total_cost ?? 0;

  //   if (isProduct(target)) {
  //     // --- Caso Product ---
  //     quantity = target.current_quantity;
  //     unitCost = target.price_buy;

  //     switch (fieldChanged) {
  //       case 'C':
  //         target.current_quantity = value;
  //         quantity = value;
  //         if (unitCost > 0) target.total_cost = quantity * unitCost;
  //         break;

  //       case 'PU':
  //         target.price_buy = value;
  //         unitCost = value;
  //         if (quantity > 0) target.total_cost = quantity * unitCost;
  //         break;

  //       case 'PT':
  //         target.total_cost = value;
  //         if (quantity > 0) target.price_buy = value / quantity;
  //         break;
  //     }

  //   } else if (isRestockLine(target)) {
  //     // --- Caso RestockFormLine ---
  //     quantity = target.quantity;
  //     unitCost = target.unit_cost;

  //     switch (fieldChanged) {
  //       case 'C':
  //         target.quantity = value;
  //         quantity = value;
  //         if (unitCost > 0) target.total_cost = quantity * unitCost;
  //         break;

  //       case 'PU':
  //         target.unit_cost = value;
  //         unitCost = value;
  //         if (quantity > 0) target.total_cost = quantity * unitCost;
  //         break;

  //       case 'PT':
  //         target.total_cost = value;
  //         if (quantity > 0) target.unit_cost = value / quantity;
  //         break;
  //     }
  //   }
  //   this.calculateBillPrices();
  // }



  /////
  updateCosts(
    fieldChanged: 'C' | 'PU' | 'PT',
    event: any, // el evento del input
    isNew: boolean,
    index?: number
  ): void {


    //console.log("EVENT : ", event)
    const value = Number(event.value);
    if (isNaN(value)) return;

    const target: Product | RestockFormLine = isNew
      ? this.newProductCreated
      : this.lines[index!];

    if (!target) return;

    let quantity: number;
    let unitCost: number;

    if (isProduct(target)) {
      quantity = target.current_quantity;
      unitCost = target.price_buy;
    } else {
      quantity = target.quantity;
      unitCost = target.unit_cost;
    }

    switch (fieldChanged) {
      case 'C':
        if (isProduct(target)) target.current_quantity = value;
        else target.quantity = value;
        quantity = value;
        if (unitCost > 0) target.total_cost = quantity * unitCost;
        break;

      case 'PU':
        if (isProduct(target)) target.price_buy = value;
        else target.unit_cost = value;

        unitCost = value;
        if (quantity > 0) target.total_cost = quantity * unitCost;
        break;

      case 'PT':
        target.total_cost = value;
        if (quantity > 0) {
          if (isProduct(target)) target.price_buy = value / quantity;
          else target.unit_cost = value / quantity;
        }
        break;
    }



    // Si es una línea de restock, actualizar el estado en el service
    if (!isNew) {
      this.restockStateService.setLines(this.lines);
    }
  }

  setUnit(value: boolean, index: number): void {
    this.restockStateService.updateLine(index, { is_unit: value })
  }
  /////
  addLine(index?: number, line?: RestockFormLine): void {
    this.restockStateService.addLine(line, index)
    console.log("LINES ADD: ", this.lines)
  }


  // 

  deleteLinea(index: number, line?: RestockFormLine): void {
    this.restockStateService.deleteLine(index, line)
    this.newProductCreated = { ...this.initialNewProduct }
  }


  //NEW PRODUCT 
  onEnterCreate(name: any, i: number): void {

    if (this.filteredProducts.length === 0) {
      this.onCreateNewProduct(name, i);
    }
  }
  onSubmitNewProduct(index: number): void {
    const quantityAux = this.newProductCreated.current_quantity;



    this.productService.createProduct({
      ...this.newProductCreated,
      current_quantity: 0
    }).pipe(
      switchMap(r => {
        if (!r.id) throw new Error("No se obtuvo el ID del producto creado");
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Producto creado correctamente', life: 3000
        });


        return this.productService.getProductById(r.id).pipe(
          tap(res => {
            if (!res.id) throw new Error("El producto no se encontró tras crearse");

            const newPriceBuyProduct: number = Number(res.price_buy);

            const newLine: RestockFormLine = {
              product_id: res.id,
              quantity: quantityAux,
              name: res.name,
              is_unit: true,
              is_iva: res.is_iva,
              is_selected: true,
              showCreateProduct: false,
              unit_cost: res.price_buy,
              unit_price: res.price_sell,
              date: null,
              total_cost: Number(newPriceBuyProduct.toFixed(2)) * quantityAux,

            };

            this.deleteLinea(index, newLine);
            this.newProductCreated = { ...this.initialNewProduct };
            if (index === 0) {
              this.addLine()
            } else {
              this.addLine(undefined, newLine);
              this.addLine();
            }
            this.selectedCategory = null

          })
        );
      }),
      catchError(err => {

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err?.error?.error || err.message || 'Ocurrió un error inesperado', life: 3000
        });
        return EMPTY; // corta la cadena y evita otro subscribe
      })
    ).subscribe();

  }



  onCreateNewProduct(name: any, i: number): void {
    this.restockStateService.updateLine(i, { showCreateProduct: true, name });
    this.newProductCreated.name = name
  }

  onSubmit(): void {
    const restocks: RestockData[] = this.lines
      .filter(res => res.product_id !== "")
      .map((res: RestockFormLine) => {
        return {
          product_id: res.product_id,
          quantity: res.quantity,
          unit_cost: res.unit_cost,
          unit_price: res.unit_price,
          supplier: this.supplier,
          date: this.dateObj.toISOString(),
          is_iva: res.is_iva
        };
      });


    if (restocks.length !== 0) {
      // const invoiceData: InvoiceData = {
      //   date: this.dateObj.toISOString(),  // fecha principal de la factura
      //   supplier: this.supplier,                          // supplier general, si aplica
      //   notes: this.supplier,                             // por ahora usamos el mismo valor que supplier
      //   restocks,
      //   subtotal: this.billPrices.subtotal,
      //   iva: this.billPrices.iva,
      //   total: this.billPrices.total
      // };

      const invoiceData: InvoiceData = {
        date: this.dateObj.toISOString(),  // fecha principal de la factura
        supplier: this.supplier,                          // supplier general, si aplica
        notes: this.supplier,                             // por ahora usamos el mismo valor que supplier
        restocks,
        ...this.billPrices
      };

      this.restockService.createInvoice(invoiceData).subscribe({
        next: (response) => {

          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: "Factura guardada correctamente", life: 3000
          });
          this.dateObj = new Date()
          this.supplier = null

          this.onCancel()
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.error.error || 'Ocurrió un error inesperado', life: 3000
          });

        }
      });


    }


  }

  onCancel(): void {
    this.restockStateService.clearLines();
    this.addLine();
    this.newProductCreated = { ...this.initialNewProduct }
  }

  // Modificamos la función para recibir las líneas actuales
  private calculateBillPrices(lines: RestockFormLine[]): void {
    let subtotal = 0;
    let iva = 0;

    lines.forEach((line, index) => {
      if (line.product_id) {


        subtotal += line.total_cost;

        const ivaPipe = new IvaPipe();
        const totalConIva = ivaPipe.transform(line.total_cost, line.is_iva);
        iva += totalConIva - line.total_cost;
        //console.log("IVA: ", iva)
      }
    });


    this.billPrices = {
      subtotal,
      iva,
      total: subtotal + iva
    };



  }




}



function isProduct(obj: Product | RestockFormLine): obj is Product {
  return (obj as Product).current_quantity !== undefined;
}

