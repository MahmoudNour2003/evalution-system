import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge px-3 py-2" [ngClass]="getBadgeClass()">
      {{ status }}
    </span>
  `,
  styles: [`
    .badge {
      font-size: 0.75rem;
      font-weight: 500;
      border-radius: 6px;
      text-transform: capitalize;
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status = '';

  getBadgeClass(): string {
    const map: Record<string, string> = {
      'Pending': 'badge-pending',
      'InProgress': 'badge-inprogress',
      'Submitted': 'badge-submitted',
      'Reviewed': 'badge-reviewed',
      'Rejected': 'badge-rejected',
      'Expired': 'badge-expired',
    };
    return map[this.status] ?? 'badge-pending';
  }
}
