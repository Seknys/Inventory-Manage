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
import { RestockBillTotal, RestockData } from '../models/restock.model';
import { DatePickerModule } from 'primeng/datepicker';
import { RestocksService } from '../services/inventory/restocks';
import { RestockFormLine } from '../models/restock.model';
import { RestockStateService } from '../services/inventory/restock-state';
import { Router } from '@angular/router';
import { IvaPipe } from '../pipes/iva-pipe';
import { TagModule } from 'primeng/tag';
import { CheckboxModule } from 'primeng/checkbox';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';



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
    ButtonGroupModule,
    CommonModule, TagModule, CheckboxModule,],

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
  lines: RestockFormLine[] = [{ ...this.initialLine }];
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
    private router: Router
  ) { }



  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    this.restockStateService.lines$.subscribe(lines => {
      if (lines.length > 0) {
        this.lines = lines;
      }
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
    console.log("INITIAL  LINE ON LOAD PRODUCTS: ", this.initialLine)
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
      // Si el usuario no escribió nada, mostramos todos los productos no seleccionados
      this.filteredProducts = this.products.filter(p =>
        !this.lines.some(line => line.product_id === p.id)
      );
      return;
    }

    // Productos que coinciden con el query
    const filteredExisting = this.products.filter(p =>
      p.name.toLowerCase().includes(query)
    );

    // Productos ya seleccionados
    const alreadySelected = filteredExisting.filter(p =>
      this.lines.some(line => line.product_id === p.id)
    );

    // Productos válidos para mostrar
    this.filteredProducts = filteredExisting.filter(p =>
      !alreadySelected.includes(p)
    );

    // Verificar si hay coincidencia exacta
    const exactMatch = this.products.some(p => p.name.toLowerCase() === query);

    // Caso 1: Mostrar "Crear ..." siempre que no haya coincidencia exacta
    if (!exactMatch) {
      this.filteredProducts.push({
        ...this.initialNewProduct,
        name: `➕ Crear "${event.query}"`,
        nameAux: event.query,
        isCreateOption: true
      });
    }

    // Caso 2: Si hay coincidencia exacta y el producto ya fue seleccionado => aviso
    if (exactMatch && alreadySelected.length > 0) {
      this.filteredProducts.push({
        ...this.initialNewProduct,
        name: `⚠ Producto ya seleccionado`,
        isSelectedNotice: true
      });
    }

    // Caso 3: Si no hubo coincidencias → igual ofrecer "Crear ..."
    if (filteredExisting.length === 0) {
      this.filteredProducts.push({
        ...this.initialNewProduct,
        name: `➕ Crear "${event.query}"`,
        nameAux: event.query,
        isCreateOption: true
      });
    }



  }




  onProductSelect(event: AutoCompleteSelectEvent, index: number): void {

    if (event.value.isCreateOption) {

      const rawName = event.value.nameAux ?? '';
      this.onCreateNewProduct(rawName, index);
      return

    }
    if (event.value.isSelectedNotice) {
      console.log("CLEAR??")
      return
    }
    const priceBuy = Number(event.value.price_buy) || 0;
    const priceSell = Number(event.value.price_sell) || 0;

    this.lines[index] = {
      product_id: event.value.id,
      quantity: 1,
      unit_cost: priceBuy,
      unit_price: priceSell,

      date: null,
      name: event.value.name,
      is_unit: true,

      total_cost: priceBuy,
      is_selected: true,
      is_iva: event.value.is_iva,
      showCreateProduct: false
    };




    this.calculateBillPrices();



  }


  updateCosts(
    fieldChanged: 'C' | 'PU' | 'PT',
    event: any, // USE THE REAL INTERFACE
    isNew: boolean,
    index?: number,

  ): void {
    let value: number = event.value;


    if (value == null) return;
    const target: Product | RestockFormLine = isNew
      ? this.newProductCreated
      : this.lines[index!];


    let quantity: number;
    let unitCost: number;
    let totalCost: number = target.total_cost ?? 0;

    if (isProduct(target)) {
      // --- Caso Product ---
      quantity = target.current_quantity;
      unitCost = target.price_buy;

      switch (fieldChanged) {
        case 'C':
          target.current_quantity = value;
          quantity = value;
          if (unitCost > 0) target.total_cost = quantity * unitCost;
          break;

        case 'PU':
          target.price_buy = value;
          unitCost = value;
          if (quantity > 0) target.total_cost = quantity * unitCost;
          break;

        case 'PT':
          target.total_cost = value;
          if (quantity > 0) target.price_buy = value / quantity;
          break;
      }

    } else if (isRestockLine(target)) {
      // --- Caso RestockFormLine ---
      quantity = target.quantity;
      unitCost = target.unit_cost;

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
          if (quantity > 0) target.unit_cost = value / quantity;
          break;
      }
    }
    this.calculateBillPrices();
  }




  setUnit(value: boolean, index: number): void {
    this.lines[index].is_unit = value;
  }
  addLine(index?: number, line?: RestockFormLine): void {
    console.log("BEFORE ADDLINE: ", this.lines)

    if (index != null) {
      // esto cubre undefined y null
      console.log("INDEX: ", index);
      this.lines[index].is_selected = false;
    }


    if (line) {

      this.lines.push(line)

    } else {
      const newLine: RestockFormLine = { ...this.initialLine };

      this.lines.push(newLine);
    }


    console.log("AFTERLINES : ", this.lines)
    this.calculateBillPrices();



  }




  deleteLinea(index: number, line?: RestockFormLine): void {


    // 1. Eliminar sin mutar el array original
    this.lines = this.lines.filter((_, i) => i !== index);

    // 2. Si ya no quedan líneas, resetear
    if (this.lines.length === 0) {
      this.resetLines(line);
    }

    // 3. Actualizar el estado centralizado
    this.restockStateService.setLines(this.lines);
    this.calculateBillPrices();
  }

  private resetLines(line?: RestockFormLine): void {
    // Siempre crear un nuevo objeto para no mutar referencias
    this.lines = [line ? { ...line } : { ...this.initialLine }];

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

        this.messages = {
          severity: 'success',
          summary: 'Éxito',
          detail: 'Producto creado correctamente'
        };

        return this.productService.getProductById(r.id).pipe(
          tap(res => {
            if (!res.id) throw new Error("El producto no se encontró tras crearse");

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
              total_cost: res.price_buy * quantityAux,

            };

            this.deleteLinea(index, newLine);
            this.newProductCreated = { ...this.initialNewProduct };
            if (index === 0) {
              this.addLine()
            } else {
              console.log("SHOULD ADD THE LINE?????")
              this.addLine(undefined, newLine);
              this.addLine();
            }

            this.selectedCategory = null
            this.calculateBillPrices();


          })
        );
      }),
      catchError(err => {
        this.messages = {
          severity: 'error',
          summary: 'Error',
          detail: err?.error?.error || err.message || 'Ocurrió un error inesperado'
        };
        return EMPTY; // corta la cadena y evita otro subscribe
      })
    ).subscribe();
    this.calculateBillPrices();
  }



  onCreateNewProduct(name: any, i: number): void {
    this.lines[i].showCreateProduct = true
    this.lines[i].name = name

    this.newProductCreated.name = name
    console.log("Crear nuevo producto con nombre:", name);
  }

  onSubmit(): void {
    const data: RestockData[] = this.lines
      .filter(res => res.product_id !== "")
      .map((res: RestockFormLine) => {
        return {
          product_id: res.product_id,
          quantity: res.quantity,
          unit_cost: res.unit_cost,
          unit_price: res.unit_price,
          supplier: this.supplier,
          date: this.dateObj.toISOString()
        };
      });





    if (data.length !== 0) {
      console.log("SUBMIT DATA; ", data)
      data.forEach((restock: RestockData) => {
        this.restockService.createRestock(restock).subscribe({
          next: (response) => {
            console.log('Restock creado con éxito:', response);

          },
          error: (err) => {
            console.error('Error al crear restock:', err);
          }
        });
      });
      this.lines = [{ ...this.initialLine }];

    }

    // Enviar cada restock a la API



  }

  onCancel(): void {
    this.restockStateService.clearLines();
    this.lines = [{ ...this.initialLine }];


  }

  private calculateBillPrices(): void {
    let subtotal = 0;
    let iva = 0;

    this.lines.forEach(line => {
      //console.log("LINE: ", line)
      if (line.is_selected) {

        subtotal += line.total_cost;

        // usando tu pipe
        const ivaPipe = new IvaPipe();
        const totalConIva = ivaPipe.transform(line.total_cost, line.is_iva);
        iva += totalConIva - line.total_cost; // solo la parte del IVA
      }
    });

    this.billPrices = {
      subtotal,
      iva,
      total: subtotal + iva
    };

    //console.log('BILL PRICES:', this.billPrices);
    //console.log('TIPOS:', typeof this.billPrices.subtotal, typeof this.billPrices.iva, typeof this.billPrices.total);

  }




}



function isProduct(obj: Product | RestockFormLine): obj is Product {
  return (obj as Product).current_quantity !== undefined;
}

function isRestockLine(obj: Product | RestockFormLine): obj is RestockFormLine {
  return (obj as RestockFormLine).quantity !== undefined;
}
