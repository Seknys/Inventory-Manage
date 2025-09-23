// interfaces/report.ts

export interface ReportResponse {
  dateMin: string;   // ISO string (ej. "2025-01-01T00:00:00.000Z")
  dateMax: string;   // ISO string
  restocks: ProductReport[];
}

export interface ProductReport {
  id: string;        // uuid del producto
  name: string;      // nombre del producto
  productRestocks: ProductRestock[] | null;
  investment?: number
  profit?: number
  is_iva: boolean

  // Nota: si no usas excludeEmpty=true, esto puede venir como null
}

export interface ProductRestock {
  restock_id: number | null;         // id del restock o null (ajustes iniciales)
  restock_quantity: number | null;           // cantidad tomada del restock o movement
  price_buy: string | null;
  price_sell: string | null;        // numeric en Postgres llega como string
  restock_date: string | null;       // ISO string
  movement_id: number;               // id del movimiento
  movement_type: string;             // tipo de movimiento (ej. "IN", "OUT", "ADJUST")
  movement_quantity: number;         // cantidad del movimiento
  reason: string | null;             // texto explicativo
  movement_date: string;
  // fecha principal (nunca null)
}


export interface SummaryTotals {
  investment: number;
  profit: number;
}
