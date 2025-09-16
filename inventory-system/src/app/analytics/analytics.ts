import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TabsModule } from 'primeng/tabs';
import { SummaryAnalytics } from './summary-analytics/summary-analytics';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [TabsModule, RouterModule, CommonModule, SummaryAnalytics],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss'
})


export class Analytics {

  activeTab = 'dashboard'; // inicial por defecto

  tabs = [
    { route: 'dashboard', label: 'Dashboard', icon: 'pi pi-home' },
    { route: 'transactions', label: 'Transactions', icon: 'pi pi-chart-line' },
    { route: 'products', label: 'Products', icon: 'pi pi-list' },
    { route: 'messages', label: 'Messages', icon: 'pi pi-inbox' }
  ];
  onTabChange(event: any) {
    this.activeTab = event.value;
  }

  ngOnInit() {


  }

}
