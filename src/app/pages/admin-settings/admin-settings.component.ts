import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, UIElement, Role, Permission, AccessException } from '../../services/admin.service';
import { 
  LucideAngularModule, 
  Settings, 
  Users, 
  Shield, 
  ShieldAlert, 
  Plus, 
  Trash2, 
  Check, 
  X,
  ChevronRight,
  Layers,
  Lock
} from 'lucide-angular';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './admin-settings.component.html',
  styleUrl: './admin-settings.component.css'
})
export class AdminSettingsComponent implements OnInit {
  activeTab: 'elements' | 'roles' | 'exceptions' = 'elements';
  
  elements: UIElement[] = [];
  roles: Role[] = [];
  exceptions: AccessException[] = [];
  
  selectedRole?: Role;
  rolePermissions: Permission[] = [];
  
  newElement: Partial<UIElement> = { name: '', type: 'Page', description: '' };
  newRole: Partial<Role> = { name: '', description: '' };
  newException: any = { role_id: 0, element_id: 0, user_email: '', access_type: 'Deny', reason: '' };

  readonly Settings = Settings;
  readonly Users = Users;
  readonly Shield = Shield;
  readonly ShieldAlert = ShieldAlert;
  readonly Plus = Plus;
  readonly Trash2 = Trash2;
  readonly Check = Check;
  readonly X = X;
  readonly ChevronRight = ChevronRight;
  readonly Layers = Layers;
  readonly Lock = Lock;

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.adminService.getElements().subscribe(data => this.elements = data);
    this.adminService.getRoles().subscribe(data => this.roles = data);
    this.adminService.getExceptions().subscribe(data => this.exceptions = data);
  }

  setTab(tab: 'elements' | 'roles' | 'exceptions') {
    this.activeTab = tab;
    this.selectedRole = undefined;
  }

  // Elements
  saveElement() {
    if (!this.newElement.name) return;
    this.adminService.createElement(this.newElement).subscribe(() => {
      this.newElement = { name: '', type: 'Page', description: '' };
      this.loadAll();
    });
  }

  // Roles
  saveRole() {
    if (!this.newRole.name) return;
    this.adminService.createRole(this.newRole).subscribe(() => {
      this.newRole = { name: '', description: '' };
      this.loadAll();
    });
  }

  selectRole(role: Role) {
    this.selectedRole = role;
    this.adminService.getRolePermissions(role.id).subscribe(data => {
      // Merge with all elements to show full list
      this.rolePermissions = this.elements.map(el => {
        const existing = data.find(p => p.element_id === el.id);
        return existing || {
          id: 0,
          role_id: role.id,
          element_id: el.id,
          element_name: el.name,
          element_type: el.type,
          can_view: false,
          can_edit: false,
          can_delete: false
        } as Permission;
      });
    });
  }

  togglePermission(perm: Permission, type: 'view' | 'edit' | 'delete') {
    if (type === 'view') perm.can_view = !perm.can_view;
    if (type === 'edit') perm.can_edit = !perm.can_edit;
    if (type === 'delete') perm.can_delete = !perm.can_delete;

    this.adminService.updatePermission(perm.role_id, perm).subscribe();
  }

  // Exceptions
  saveException() {
    if (!this.newException.user_email || !this.newException.role_id || !this.newException.element_id) return;
    this.adminService.createException(this.newException).subscribe(() => {
      this.newException = { role_id: 0, element_id: 0, user_email: '', access_type: 'Deny', reason: '' };
      this.loadAll();
    });
  }

  deleteException(id: number) {
    this.adminService.deleteException(id).subscribe(() => this.loadAll());
  }
}
