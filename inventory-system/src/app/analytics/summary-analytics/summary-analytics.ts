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
      { field: 'profit', header: 'Ganancias' }
    ];
    this.loadSummaryAnalytics();




  }
  loadSummaryAnalytics(): void {
    this.analyticsService.getSummaryAnalytics().subscribe({
      next: (summary) => {
        this.dataSummary = summary

        this.summaryProducts = this.dataSummary.restocks.map(product => {
          // // Calcula el income de cada product sumando todos los productRestocks
          // let investment = 0;
          // let profit = 0;

          // if (product.productRestocks) {

          //   investment = product.productRestocks.reduce((acc, restock) => {

          //     const qty = restock.movement_quantity ?? 0;

          //     const price = parseFloat(restock.price_buy ?? '0');
          //     const sell = parseFloat(restock.price_sell ?? '0');

          //     return acc + qty * price;
          //   }, 0);
          // }

          // return {
          //   ...product,
          //   investment: parseFloat(investment.toFixed(2)) // redondeo a 2 decimales
          // };

          if (!product.productRestocks) {
            return { ...product, investment: 0, profit: 0 };
          }

          // Usamos reduce para acumular inversión y profit en un solo paso
          const { investment, profit } = product.productRestocks.reduce(
            (acc, restock) => {
              const qty = restock.movement_quantity ?? 0;
              const buy = parseFloat(restock.price_buy ?? '0');
              const sell = parseFloat(restock.price_sell ?? '0');

              acc.investment += qty * buy;
              acc.profit += qty * (sell - buy);

              return acc;
            },
            { investment: 0, profit: 0 }
          );

          return { ...product, investment: parseFloat(investment.toFixed(2)), profit: parseFloat(profit.toFixed(2)) };
        })

        // console.log("INCOME : ", this.summaryProducts)


      }
    })

  }

}




