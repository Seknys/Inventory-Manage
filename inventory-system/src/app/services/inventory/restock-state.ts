import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { RestockFormLine } from '../../models/restock.model';
const STORAGE_KEY = 'restock-lines';


@Injectable({
  providedIn: 'root'
})
export class RestockStateService {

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



  private linesSubject = new BehaviorSubject<RestockFormLine[]>(this.loadFromStorage());

  lines$ = this.linesSubject.asObservable();

  constructor() { }

  /** Devuelve el valor actual */
  getLines(): RestockFormLine[] {
    return this.linesSubject.value;
  }

  /** Actualiza las líneas en memoria y storage */
  setLines(lines: RestockFormLine[]): void {
    this.linesSubject.next(lines);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }

  /** Limpia todo */
  clearLines(): void {
    this.linesSubject.next([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  /** Carga desde localStorage */
  private loadFromStorage(): RestockFormLine[] {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as RestockFormLine[];
        return parsed.length > 0 ? parsed : [{ ...this.initialLine }];
      } catch {
        // Si hay error en parseo, devolver línea inicial
        return [{ ...this.initialLine }];
      }
    }
    return [{ ...this.initialLine }];
  }

  addLine(line?: RestockFormLine, indexToDeselect?: number): void {
    const current = this.getLines();

    // Si hay index, deseleccionar
    let updated = [...current];
    if (indexToDeselect != null) {
      updated[indexToDeselect] = {
        ...updated[indexToDeselect],
        is_selected: false
      };
    }

    // Agregar nueva línea
    const newLine = line ? { ...line } : { ...this.initialLine };
    updated = [...updated, newLine];

    this.setLines(updated);
  }

  deleteLine(index: number, fallback?: RestockFormLine): void {
    let updated = this.getLines().filter((_, i) => i !== index);

    if (updated.length === 0) {
      updated = [fallback ? { ...fallback } : { ...this.initialLine }];
    }

    this.setLines(updated);
  }

  updateLine(index: number, patch: Partial<RestockFormLine>): void {
    const updated = this.getLines().map((line, i) =>
      i === index ? { ...line, ...patch } : line
    );
    this.setLines(updated);
  }



}
