
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { MenuItem } from 'primeng/api';
import { TabsModule } from 'primeng/tabs';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [MenubarModule, TabsModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit {
  constructor(private router: Router) { }
  tabs: any = []
  activeTab: string = '';



  ngOnInit() {
    this.tabs = [
      {
        route: '/', label: 'Inicio',
        icon: 'pi pi-home',
      },
      {
        route: '/add-product', label: 'Agregar Producto',
        icon: 'pi pi-plus-circle',
      },
      {
        route: '/charts', label: 'Analiticas y Reportes',
        icon: 'pi pi-chart-bar',
      },
      {
        route: '/bill-form', label: 'Añadir Factura',
        icon: 'pi pi-dollar',
      }
    ];
    console.log("INIT NAVBAR")
    // actualizar cuando cambia la ruta
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        console.log("this.router.url", this.router.url)
        this.activeTab = this.router.url;
      }
    });

    // inicializar con la ruta actual al cargar
    this.activeTab = this.router.url;
  }
}