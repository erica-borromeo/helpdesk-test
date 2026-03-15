import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TicketService, Stats } from '../../services/ticket.service';
import { 
  LucideAngularModule, 
  FileText, 
  Clock, 
  RefreshCw, 
  CheckCircle,
  AlertTriangle
} from 'lucide-angular';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  stats: Stats = { total: 0, open: 0, inProgress: 0, resolved: 0, breached: 0 };
  
  readonly FileText = FileText;
  readonly Clock = Clock;
  readonly RefreshCw = RefreshCw;
  readonly CheckCircle = CheckCircle;
  readonly AlertTriangle = AlertTriangle;

  constructor(private ticketService: TicketService) {}

  ngOnInit() {
    this.ticketService.getStats().subscribe(stats => {
      this.stats = stats;
    });
  }
}
