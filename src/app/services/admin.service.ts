import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UIElement {
  id: number;
  name: string;
  type: string;
  description: string;
  parent_id?: number;
}

export interface Role {
  id: number;
  name: string;
  description: string;
  is_system: boolean;
}

export interface Permission {
  id: number;
  role_id: number;
  element_id: number;
  element_name: string;
  element_type: string;
  can_view: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

export interface AccessException {
  id: number;
  role_id: number;
  role_name: string;
  element_id: number;
  element_name: string;
  user_email: string;
  access_type: 'Allow' | 'Deny';
  reason: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  constructor(private http: HttpClient) {}

  getElements(): Observable<UIElement[]> {
    return this.http.get<UIElement[]>('/api/rbac/elements');
  }

  createElement(element: Partial<UIElement>): Observable<any> {
    return this.http.post('/api/rbac/elements', element);
  }

  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>('/api/rbac/roles');
  }

  createRole(role: Partial<Role>): Observable<any> {
    return this.http.post('/api/rbac/roles', role);
  }

  getRolePermissions(roleId: number): Observable<Permission[]> {
    return this.http.get<Permission[]>(`/api/rbac/roles/${roleId}/permissions`);
  }

  updatePermission(roleId: number, permission: any): Observable<any> {
    return this.http.post(`/api/rbac/roles/${roleId}/permissions`, permission);
  }

  getExceptions(): Observable<AccessException[]> {
    return this.http.get<AccessException[]>('/api/rbac/exceptions');
  }

  createException(exception: any): Observable<any> {
    return this.http.post('/api/rbac/exceptions', exception);
  }

  deleteException(id: number): Observable<any> {
    return this.http.delete(`/api/rbac/exceptions/${id}`);
  }
}
