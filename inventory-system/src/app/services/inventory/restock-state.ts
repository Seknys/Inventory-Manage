import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { RestockFormLine } from '../../models/restock.model';
const STORAGE_KEY = 'restock-lines';


@Injectable({
  providedIn: 'root'
})
export class RestockStateService {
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
    return saved ? JSON.parse(saved) : [];
  }
}
