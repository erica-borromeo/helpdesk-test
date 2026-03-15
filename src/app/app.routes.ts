import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ServiceCatalogComponent } from './pages/service-catalog/service-catalog.component';
import { CreateTicketComponent } from './pages/create-ticket/create-ticket.component';
import { AdminSettingsComponent } from './pages/admin-settings/admin-settings.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'service-catalog', component: ServiceCatalogComponent },
  { path: 'create-ticket', component: CreateTicketComponent },
  { path: 'create-ticket/:categoryId', component: CreateTicketComponent },
  { path: 'admin-settings', component: AdminSettingsComponent },
];
