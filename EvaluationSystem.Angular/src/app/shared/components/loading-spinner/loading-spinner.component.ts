import { Component } from '@angular/core';
import { NgxSpinnerModule } from 'ngx-spinner';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [NgxSpinnerModule],
  template: `
    <ngx-spinner
      bdColor="rgba(15, 23, 42, 0.8)"
      size="medium"
      color="#6366f1"
      type="ball-clip-rotate-pulse"
      [fullScreen]="true">
      <p style="color: #94a3b8; margin-top: 12px; font-size: 0.875rem;">Loading...</p>
    </ngx-spinner>
  `
})
export class LoadingSpinnerComponent {}
