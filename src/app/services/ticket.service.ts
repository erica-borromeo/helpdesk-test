import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BusinessUnit {
  id: number;
  name: string;
  code: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  description: string;
  bu_id: number;
  bu_name?: string;
}

export interface Asset {
  id: number;
  name: string;
  type: string;
  serial_number: string;
  status: string;
  assigned_to: string;
}

export interface TicketNote {
  id: number;
  ticket_id: number;
  note: string;
  author: string;
  is_internal: boolean;
  created_at: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  type: string;
  category_id: number;
  category_name: string;
  bu_id: number;
  bu_name: string;
  asset_id?: number;
  asset_name?: string;
  user_name: string;
  created_at: string;
  sla_due: string;
  internal_notes?: string;
}

export interface Stats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  breached: number;
}

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  constructor(private http: HttpClient) {}

  getTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>('/api/tickets');
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>('/api/categories');
  }

  getBusinessUnits(): Observable<BusinessUnit[]> {
    return this.http.get<BusinessUnit[]>('/api/business-units');
  }

  getAssets(): Observable<Asset[]> {
    return this.http.get<Asset[]>('/api/assets');
  }

  getStats(): Observable<Stats> {
    return this.http.get<Stats>('/api/stats');
  }

  getTicketNotes(ticketId: number): Observable<TicketNote[]> {
    return this.http.get<TicketNote[]>(`/api/tickets/${ticketId}/notes`);
  }

  addTicketNote(ticketId: number, note: any): Observable<any> {
    return this.http.post(`/api/tickets/${ticketId}/notes`, note);
  }

  createTicket(ticket: any): Observable<any> {
    return this.http.post('/api/tickets', ticket);
  }

  updateTicket(id: number, data: any): Observable<any> {
    return this.http.patch(`/api/tickets/${id}`, data);
  }
}
