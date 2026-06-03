import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AssignmentService } from '../../../core/services/assignment.service';
import { AuthService } from '../../../core/services/auth.service';
import { AssignmentList } from '../../../core/models/assignment.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-pending-list',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <div class="fade-in">
      <app-page-header title="My Evaluations" subtitle="Evaluations assigned to you"></app-page-header>

      <div class="row g-4" *ngIf="assignments().length > 0; else emptyState">
        <div class="col-md-6 col-lg-4" *ngFor="let a of assignments()">
          <div class="card-dark p-4 eval-card h-100">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <app-status-badge [status]="a.status"></app-status-badge>
              <span class="text-secondary small">{{ a.dueDate | date:'mediumDate' }}</span>
            </div>
            <h5 class="template-name mb-1">{{ a.templateName }}</h5>
            <p class="text-secondary small mb-0">
              Evaluating: <span class="text-primary-light">{{ a.evaluateeName }}</span>
            </p>

            <div class="due-indicator mt-3 mb-3" [class.overdue]="isOverdue(a.dueDate)">
              <svg width="14" height="14" fill="currentColor" class="me-1" viewBox="0 0 16 16">
                <path d="M8 3.5a.5.5 0 00-1 0V9a.5.5 0 00.252.434l3.5 2a.5.5 0 00.496-.868L8 8.71V3.5z"/>
                <path d="M8 16A8 8 0 108 0a8 8 0 000 16zm7-8A7 7 0 111 8a7 7 0 0114 0z"/>
              </svg>
              <span>{{ isOverdue(a.dueDate) ? 'Overdue' : 'Due ' + (a.dueDate | date:'mediumDate') }}</span>
            </div>

            <a
              *ngIf="a.status === 'Pending' || a.status === 'InProgress'"
              [routerLink]="['/evaluations', a.id]"
              class="btn btn-primary w-100">
              {{ a.status === 'InProgress' ? 'Continue' : 'Start Evaluation' }}
            </a>
            <div *ngIf="a.status === 'Submitted' || a.status === 'Reviewed'"
              class="btn w-100 btn-outline-success disabled">
              ✓ Completed
            </div>
          </div>
        </div>
      </div>

      <ng-template #emptyState>
        <div class="text-center py-5">
          <div class="empty-icon mb-3">
            <svg width="60" height="60" fill="#334155" viewBox="0 0 16 16">
              <path d="M2 2a2 2 0 012-2h8a2 2 0 012 2v13.5a.5.5 0 01-.777.416L8 13.101l-5.223 2.815A.5.5 0 012 15.5V2z"/>
            </svg>
          </div>
          <h5 class="text-secondary">No evaluations assigned</h5>
          <p class="text-secondary small">You have no pending evaluations at this time.</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .eval-card { transition: transform 0.2s, box-shadow 0.2s; }
    .eval-card:hover { transform: translateY(-3px); box-shadow: 0 8px 32px rgba(99,102,241,0.2); }
    .template-name { font-size: 1rem; font-weight: 600; color: var(--text-primary); }
    .text-primary-light { color: var(--primary); }
    .due-indicator { font-size: 0.8rem; color: var(--text-secondary); display: flex; align-items: center; }
    .due-indicator.overdue { color: #ef4444; }
    .btn-outline-success { border-color: #10b981; color: #10b981; font-size: 0.9rem; }
    .empty-icon { opacity: 0.4; }
  `]
})
export class PendingListComponent implements OnInit {
  private assignmentService = inject(AssignmentService);
  private authService = inject(AuthService);

  assignments = signal<AssignmentList[]>([]);

  ngOnInit(): void {
    this.assignmentService.getMyEvaluations().subscribe({
      next: (data) => this.assignments.set(data),
      error: () => this.assignments.set([])
    });
  }

  isOverdue(dueDate: string): boolean {
    return new Date(dueDate) < new Date();
  }
}
