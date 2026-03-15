import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  LucideAngularModule, 
  LayoutDashboard, 
  AlertCircle, 
  FileText, 
  BookOpen, 
  RefreshCw, 
  CheckCircle, 
  Clock, 
  Plus, 
  Search, 
  Bell, 
  User, 
  Settings, 
  Menu,
  Monitor,
  Package,
  Lock,
  MailWarning,
  ChevronRight,
  LogOut,
  Star,
  Layers,
  BarChart3,
  X,
  ChevronDown,
  Paperclip,
  History,
  Info,
  Database
} from 'lucide-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  readonly LayoutDashboard = LayoutDashboard;
  readonly AlertCircle = AlertCircle;
  readonly FileText = FileText;
  readonly BookOpen = BookOpen;
  readonly RefreshCw = RefreshCw;
  readonly CheckCircle = CheckCircle;
  readonly Clock = Clock;
  readonly Plus = Plus;
  readonly Search = Search;
  readonly Bell = Bell;
  readonly User = User;
  readonly Settings = Settings;
  readonly Menu = Menu;
  readonly Monitor = Monitor;
  readonly Package = Package;
  readonly Lock = Lock;
  readonly MailWarning = MailWarning;
  readonly ChevronRight = ChevronRight;
  readonly LogOut = LogOut;
  readonly Star = Star;
  readonly Layers = Layers;
  readonly BarChart3 = BarChart3;
  readonly X = X;
  readonly ChevronDown = ChevronDown;
  readonly Paperclip = Paperclip;
  readonly History = History;
  readonly Info = Info;
  readonly Database = Database;

  openMenus: Record<string, boolean> = {
    dashboard: true,
    favorites: true,
    incident: false,
    request: false,
    knowledge: false
  };

  searchQuery = '';

  ngOnInit() {}

  toggleMenu(menu: string) {
    this.openMenus[menu] = !this.openMenus[menu];
  }
}
