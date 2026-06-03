import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { AssignmentService } from '../../../core/services/assignment.service';
import { AssignmentList } from '../../../core/models/assignment.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { AssignmentFormComponent } from '../assignment-form/assignment-form.component';

@Component({
  selector: 'app-assignment-list',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, StatusBadgeComponent, ConfirmDialogComponent, AssignmentFormComponent],
  template: `
    <div class="fade-in">
      <app-page-header title="Assignments" subtitle="Manage evaluation assignments">
        <button class="btn btn-primary" (click)="openForm()">
          <svg width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
            <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z"/>
          </svg>
          New Assignment
        </button>
      </app-page-header>

      <!-- Filter Tabs -->
      <div class="status-tabs mb-4">
        <button
          *ngFor="let tab of tabs"
          class="tab-btn"
          [class.active]="activeTab() === tab.value"
          (click)="setTab(tab.value)">
          {{ tab.label }}
          <span class="tab-count">{{ getCount(tab.value) }}</span>
        </button>
      </div>

      <!-- Table -->
      <div class="card-dark">
        <div class="table-responsive">
          <table class="table table-dark-custom mb-0">
            <thead>
              <tr>
                <th>Template</th>
                <th>Evaluator</th>
                <th>Evaluatee</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let a of filteredAssignments()">
                <td class="fw-500">{{ a.templateName }}</td>
                <td class="text-secondary">{{ a.evaluatorName }}</td>
                <td class="text-secondary">{{ a.evaluateeName }}</td>
                <td><app-status-badge [status]="a.status"></app-status-badge></td>
                <td class="text-secondary">{{ a.dueDate | date:'mediumDate' }}</td>
                <td class="text-secondary">{{ a.createdAt | date:'mediumDate' }}</td>
                <td>
                  <button class="btn btn-sm btn-icon btn-icon-danger" (click)="openDeleteDialog(a)" title="Delete">
                    <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                      <path fill-rule="evenodd" d="M14.5 3a1 1 0 01-1 1H13v9a2 2 0 01-2 2H5a2 2 0 01-2-2V4h-.5a1 1 0 01-1-1V2a1 1 0 011-1H6a1 1 0 011-1h2a1 1 0 011 1h3.5a1 1 0 011 1v1z"/>
                    </svg>
                  </button>
                </td>
              </tr>
              <tr *ngIf="filteredAssignments().length === 0">
                <td colspan="7" class="text-center py-5 text-secondary">No assignments found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <app-assignment-form #assignmentForm (saved)="onSaved()"></app-assignment-form>

    <app-confirm-dialog
      #confirmDialog
      title="Delete Assignment"
      message="Delete this assignment?"
      (confirmed)="confirmDelete()">
    </app-confirm-dialog>
  `,
  styles: [`
    .status-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
    .tab-btn {
      padding: 8px 16px; border-radius: 8px; border: 1px solid var(--border-color);
      background: transparent; color: var(--text-secondary); cursor: pointer;
      font-size: 0.85rem; font-weight: 500; transition: all 0.2s;
      display: flex; align-items: center; gap: 8px;
    }
    .tab-btn.active { background: rgba(99,102,241,0.1); border-color: var(--primary); color: var(--primary); }
    .tab-count {
      background: rgba(99,102,241,0.15); color: var(--primary);
      padding: 1px 8px; border-radius: 10px; font-size: 0.75rem;
    }
    .tab-btn:not(.active) .tab-count { background: var(--border-color); color: var(--text-secondary); }
    .btn-icon {
      width: 30px; height: 30px; padding: 0; border-radius: 6px;
      display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid;
    }
    .btn-icon-danger { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.2); color: #ef4444; }
    .fw-500 { font-weight: 500; }
  `]
})
export class AssignmentListComponent implements OnInit {
  @ViewChild('assignmentForm') assignmentForm!: AssignmentFormComponent;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  private assignmentService = inject(AssignmentService);
  private toastr = inject(ToastrService);

  assignments = signal<AssignmentList[]>([]);
  filteredAssignments = signal<AssignmentList[]>([]);
  selectedAssignment = signal<AssignmentList | null>(null);
  activeTab = signal('All');

  tabs = [
    { label: 'All', value: 'All' },
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'InProgress' },
    { label: 'Submitted', value: 'Submitted' },
    { label: 'Reviewed', value: 'Reviewed' },
  ];

  ngOnInit(): void {
    this.loadAssignments();
  }

  loadAssignments(): void {
    this.assignmentService.getAll().subscribe({
      next: (data) => {
        this.assignments.set(data);
        this.applyFilter();
      },
      error: () => this.toastr.error('Failed to load assignments')
    });
  }

  setTab(tab: string): void {
    this.activeTab.set(tab);
    this.applyFilter();
  }

  applyFilter(): void {
    const tab = this.activeTab();
    const all = this.assignments();
    this.filteredAssignments.set(tab === 'All' ? all : all.filter(a => a.status === tab));
  }

  getCount(tab: string): number {
    const all = this.assignments();
    return tab === 'All' ? all.length : all.filter(a => a.status === tab).length;
  }

  openForm(): void {
    this.assignmentForm.open();
  }

  onSaved(): void {
    this.loadAssignments();
    this.toastr.success('Assignment created');
  }

  openDeleteDialog(a: AssignmentList): void {
    this.selectedAssignment.set(a);
    this.confirmDialog.open();
  }

  confirmDelete(): void {
    const a = this.selectedAssignment();
    if (!a) return;
    this.assignmentService.delete(a.id).subscribe({
      next: () => { this.toastr.success('Assignment deleted'); this.loadAssignments(); },
      error: () => this.toastr.error('Failed to delete')
    });
  }
}
