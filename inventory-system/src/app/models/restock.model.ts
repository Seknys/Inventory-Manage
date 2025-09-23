import { Product } from "./product.model";

export interface RestockData {
    product_id: string;
    name?: string | null;
    quantity: number;
    unit_cost: number; // Price_buy per unit
    unit_price: number;// Price_sell per unit
    supplier?: string | null;
    date: string | null;
    is_iva: boolean;
    total_cost?: number
}
export interface StockMovement {
    id: number;
    product_id: string;
    movement_type: 'IN' | 'OUT' | 'ADJUST';
    quantity: number;
    reason?: string;
    movement_date: Date;
}
export interface SuccessRestockResponse {
    message: string;
    restock: RestockData;
    product: Product
}
export interface SuccessInvoiceResponse {
    message: string;
    invoice: InvoiceData;
}
export interface RestockFormLine extends RestockData {
    is_unit: boolean;
    dateObj?: Date;
    total_cost: number;
    is_selected: boolean
    is_iva: boolean
    showCreateProduct: boolean
}

export interface RestockBillTotal {
    subtotal: number,
    iva: number,
    total: number
}
export interface InvoiceData extends RestockBillTotal {
    date: string | null;
    supplier: string | null;
    notes: string | null;
    restocks: RestockData[]
}