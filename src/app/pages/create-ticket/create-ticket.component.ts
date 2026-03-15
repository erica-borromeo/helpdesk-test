import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TicketService, Category, BusinessUnit, Asset } from '../../services/ticket.service';
import { 
  LucideAngularModule, 
  ChevronRight, 
  Paperclip, 
  Info, 
  History 
} from 'lucide-angular';

@Component({
  selector: 'app-create-ticket',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './create-ticket.component.html',
  styleUrl: './create-ticket.component.css'
})
export class CreateTicketComponent implements OnInit {
  category?: Category;
  businessUnits: BusinessUnit[] = [];
  assets: Asset[] = [];
  
  formData = {
    title: '',
    description: '',
    priority: 'Medium',
    type: 'Incident',
    category_id: 1,
    bu_id: 1,
    asset_id: undefined as number | undefined,
    user_name: 'Erica Borromeo',
    impact: 'LOW',
    urgency: 'LOW',
    assignment_group: 'Service Desk',
    client_name: 'RCM Technologies',
    technician: 'Choose one',
    additional_comments: ''
  };

  readonly ChevronRight = ChevronRight;
  readonly Paperclip = Paperclip;
  readonly Info = Info;
  readonly History = History;

  now = new Date().toLocaleString();

  constructor(
    private ticketService: TicketService, 
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.ticketService.getBusinessUnits().subscribe(bus => this.businessUnits = bus);
    this.ticketService.getAssets().subscribe(assets => this.assets = assets);

    const categoryId = this.route.snapshot.paramMap.get('categoryId');
    if (categoryId) {
      this.ticketService.getCategories().subscribe(cats => {
        this.category = cats.find(c => c.id === +categoryId);
        if (this.category) {
          this.formData.category_id = this.category.id;
          this.formData.bu_id = this.category.bu_id;
        }
      });
    }
  }

  handleSubmit() {
    const payload = {
      ...this.formData,
      priority: this.formData.priority === 'P4' ? 'Low' : this.formData.priority
    };
    this.ticketService.createTicket(payload).subscribe(() => {
      this.router.navigate(['/dashboard']);
    });
  }

  onCancel() {
    this.router.navigate(['/dashboard']);
  }
}
