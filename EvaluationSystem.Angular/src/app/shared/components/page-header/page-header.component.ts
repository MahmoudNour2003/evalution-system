import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1">{{ title }}</h2>
        <p *ngIf="subtitle" class="text-secondary mb-0 small">{{ subtitle }}</p>
      </div>
      <div>
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .page-header h2 {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
    }
  `]
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
}
