
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { MenuItem } from 'primeng/api';
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [MenubarModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit {
  items: MenuItem[] = [];

  ngOnInit() {
    this.items = [
      {
        label: 'Inicio',
        icon: 'pi pi-home',
        routerLink: '/'
      },
      {
        label: 'Agregar Producto',
        icon: 'pi pi-plus-circle',
        routerLink: '/add-product'
      },
      {
        label: 'Analiticas y Reportes',
        icon: 'pi pi-chart-bar',
        routerLink: '/charts'
      },
      {
        label: 'Añadir Factura',
        icon: 'pi pi-dollar',
        routerLink: '/bill-form'
      },

    ];
  }
}