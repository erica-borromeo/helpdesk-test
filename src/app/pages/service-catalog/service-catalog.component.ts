import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TicketService, Category } from '../../services/ticket.service';
import { 
  LucideAngularModule, 
  Monitor, 
  Package, 
  Lock, 
  MailWarning, 
  FileText,
  Database,
  DollarSign
} from 'lucide-angular';

@Component({
  selector: 'app-service-catalog',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './service-catalog.component.html',
  styleUrl: './service-catalog.component.css'
})
export class ServiceCatalogComponent implements OnInit {
  categories: Category[] = [];
  
  readonly Monitor = Monitor;
  readonly Package = Package;
  readonly Lock = Lock;
  readonly MailWarning = MailWarning;
  readonly FileText = FileText;
  readonly Database = Database;
  readonly DollarSign = DollarSign;

  iconMap: Record<string, any> = {
    'Monitor': Monitor,
    'Package': Package,
    'Lock': Lock,
    'MailWarning': MailWarning,
    'FileText': FileText,
    'Database': Database,
    'DollarSign': DollarSign
  };

  constructor(private ticketService: TicketService, private router: Router) {}

  ngOnInit() {
    this.ticketService.getCategories().subscribe(cats => {
      this.categories = cats;
    });
  }

  onSelect(cat: Category) {
    this.router.navigate(['/create-ticket', cat.id]);
  }

  getIcon(iconName: string) {
    return this.iconMap[iconName] || FileText;
  }
}
