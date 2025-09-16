import { Component, OnInit } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../../services/inventory/analytics';
import { ProductReport, ReportResponse } from '../../models/analytics.model';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabel } from 'primeng/floatlabel';
import { DatePickerModule } from 'primeng/datepicker';

@Component({
  selector: 'app-summary-analytics',
  standalone: true,
  imports: [TableModule, CommonModule, FormsModule, InputTextModule, FloatLabel, DatePickerModule],
  templateUrl: './summary-analytics.html',
  styleUrl: './summary-analytics.scss'
})
export class SummaryAnalytics implements OnInit {


  constructor(
    private analyticsService: AnalyticsService
  ) { }
  cols: any;
  maxDate: Date | undefined;
  dateObj: Date | undefined;

  products: any;
  dataSummary: ReportResponse | null = null
  summaryProducts: ProductReport[] = []

  ngOnInit(): void {
    this.maxDate = new Date();
    this.cols = [

      { field: 'name', header: 'Producto' },
      { field: 'investment', header: 'Inversion' },
      { field: 'quantity', header: 'Ganancias' }
    ];
    this.loadSummaryAnalytics();




  }
  loadSummaryAnalytics(): void {
    this.analyticsService.getSummaryAnalytics().subscribe({
      next: (summary) => {
        this.dataSummary = summary

        this.summaryProducts = this.dataSummary.restocks.map(product => {
          // Calcula el income de cada product sumando todos los productRestocks
          let investment = 0;

          if (product.productRestocks) {
            // investment = product.productRestocks.reduce((acc, restock) => {
            //   // const cost = parseFloat(restock.unit_cost ?? '0'); // convertir string → number
            //   // const qty = restock.quantity ?? 0;
            //   return acc + cost * qty;
            // }, 0);
          }

          return {
            ...product,
            investment // 👈 agrega el income calculado
          };
        })

        console.log("INCOME : ", this.summaryProducts)


      }
    })

  }

}




