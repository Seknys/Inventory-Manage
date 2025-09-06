import { Routes } from '@angular/router';
import { ProductList } from './product-list/product-list';

import { ProductForm } from './product-form/product-form';
import { Analytics } from './analytics/analytics';
import { BillForm } from './bill-form/bill-form';

export const routes: Routes = [
  { path: '', component: ProductList },      // Main page shows product list
  { path: 'add-product', component: ProductForm },
  { path: 'edit-product/:id', component: ProductForm },
  { path: 'add-product/:bill', component: ProductForm },
  { path: "charts", component: Analytics },
  { path: "bill-form", component: BillForm }

];