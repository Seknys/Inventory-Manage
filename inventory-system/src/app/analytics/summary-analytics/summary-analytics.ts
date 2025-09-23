import { Component, OnInit } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../../services/inventory/analytics';
import { ProductReport, ReportResponse, SummaryTotals } from '../../models/analytics.model';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabel } from 'primeng/floatlabel';
import { DatePickerModule } from 'primeng/datepicker';
import { IvaPipe } from '../../pipes/iva-pipe';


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
  dateObjI: Date | undefined;
  dateObjF: Date | undefined;
  summaryTotals: SummaryTotals = { investment: 0, profit: 0 };


  filter: { dateMin: string | undefined, dateMax: string | undefined, excludeEmpty?: boolean | undefined } = {
    dateMin: "", dateMax: "", excludeEmpty: undefined

  }

  products: any;
  dataSummary: ReportResponse | null = null

  summaryProducts: ProductReport[] = []

  ngOnInit(): void {
    this.maxDate = new Date();
    this.dateObjF = this.maxDate
    this.dateObjI = new Date(this.maxDate.getFullYear(), this.maxDate.getMonth(), 1)
    this.filter = {
      dateMin: this.dateObjI.toISOString(),
      dateMax: this.dateObjF.toISOString(),
    }
    this.cols = [

      { field: 'name', header: 'Producto' },
      { field: 'investment', header: 'Inversion' },
      { field: 'profit', header: 'Ganancias' }
    ];
    this.loadSummaryAnalytics(this.filter);




  }
  loadSummaryAnalytics(filter: { dateMin: string | undefined, dateMax: string | undefined, excludeEmpty?: boolean | undefined }): void {
    console.log("FILTER: ", filter)

    this.analyticsService.getSummaryAnalytics(filter).subscribe({
      next: (summary) => {
        this.dataSummary = summary
        this.summaryProducts = this.dataSummary.restocks.map(product => {
          if (!product.productRestocks) {
            return { ...product, investment: 0, profit: 0 };
          }

          // Usamos reduce para acumular inversión y profit
          const { investment, profit } = product.productRestocks.reduce(
            (acc, restock) => {
              const qty = restock.movement_quantity ?? 0;

              // Aplicamos IVA si corresponde

              const ivaPipe = new IvaPipe();
              const buy = ivaPipe.transform(parseFloat(restock.price_buy ?? '0'), product.is_iva);
              const sell = parseFloat(restock.price_sell ?? '0');

              acc.investment += qty * buy;
              acc.profit += qty * (sell - buy);


              return acc;
            },
            { investment: 0, profit: 0 }
          );

          return {
            ...product,
            investment: parseFloat(investment.toFixed(2)),
            profit: parseFloat(profit.toFixed(2))
          };
        });
        console.log("THIS DATA: ", this.dataSummary.restocks)
        this.summaryTotals = this.summaryProducts.reduce(
          (acc, prod) => {
            acc.investment += prod.investment ?? 0;
            acc.profit += prod.profit ?? 0;
            return acc;
          },
          { investment: 0, profit: 0 }
        );


        // Redondear los totales a 2 decimales
        this.summaryTotals.investment = parseFloat(this.summaryTotals.investment.toFixed(2));
        this.summaryTotals.profit = parseFloat(this.summaryTotals.profit.toFixed(2));

        console.log("Totales:", this.summaryTotals);





      }
    })

  }

  onDateChange(): void {
    if (!this.dateObjI || !this.dateObjF) return; // esperamos a que ambas tengan valor

    const filter = {
      dateMin: this.dateObjI.toISOString(),
      dateMax: this.dateObjF.toISOString(),
      excludeEmpty: true
    };
    this.loadSummaryAnalytics(filter)


  }

}




