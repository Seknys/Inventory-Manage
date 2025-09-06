export interface Product {
  id: string | null;
  name: string;
  current_quantity: number;
  price_sell: number;
  price_buy: number;
  dateAdded?: string | null; //CHECK THE  OBLIGATORY 
  min_stock_level?: number;
  is_iva: boolean;
  category_id?: number;
  category?: string;
  barcode?: string;
  is_active?: boolean;
  total_cost?: number;


}
export interface SuccessProductResponse {
  message: string;
  product: Product;
}

export interface Category {
  id: number;
  name: string;
}
export interface productSell {
  product_id: string;
  quantity: number;
  date_added: string | null;

}

export interface CreateProductOption extends Product {

  nameAux?: string;
  isCreateOption?: boolean;
  isSelectedNotice?: boolean
};



