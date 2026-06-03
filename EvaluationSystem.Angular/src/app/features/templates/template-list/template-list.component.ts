import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TemplateService } from '../../../core/services/template.service';
import { TemplateList } from '../../../core/models/template.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-template-list',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeaderComponent, ConfirmDialogComponent],
  template: `
    <div class="fade-in">
      <app-page-header title="Templates" subtitle="Manage evaluation templates">
        <a routerLink="/templates/new" class="btn btn-primary">
          <svg width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
            <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z"/>
          </svg>
          New Template
        </a>
      </app-page-header>

      <div class="card-dark">
        <div class="table-responsive">
          <table class="table table-dark-custom mb-0">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Sections</th>
                <th>Criteria</th>
                <th>Created By</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of templates()">
                <td>
                  <div class="fw-500">{{ t.title }}</div>
                  <div class="text-secondary small" *ngIf="t.description">{{ t.description }}</div>
                </td>
                <td>
                  <span class="badge" [ngClass]="t.isActive ? 'badge-reviewed' : 'badge-rejected'">
                    {{ t.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>
                  <span class="badge badge-inprogress px-2">{{ t.sectionCount }}</span>
                </td>
                <td>
                  <span class="badge badge-submitted px-2">{{ t.criteriaCount }}</span>
                </td>
                <td class="text-secondary">{{ t.createdByName }}</td>
                <td class="text-secondary">{{ t.createdAt | date:'mediumDate' }}</td>
                <td>
                  <div class="d-flex gap-2">
                    <a [routerLink]="['/templates', t.id, 'edit']" class="btn btn-sm btn-icon" title="Edit">
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M12.146.146a.5.5 0 01.708 0l3 3a.5.5 0 010 .708l-10 10a.5.5 0 01-.168.11l-5 2a.5.5 0 01-.65-.65l2-5a.5.5 0 01.11-.168l10-10z"/>
                      </svg>
                    </a>
                    <button class="btn btn-sm btn-icon"
                      [class.btn-icon-warning]="t.isActive"
                      [class.btn-icon-success]="!t.isActive"
                      [title]="t.isActive ? 'Deactivate' : 'Activate'"
                      (click)="toggleActive(t)">
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 118 1a7 7 0 010 14zm0 1A8 8 0 108 0a8 8 0 000 16z"/>
                        <path *ngIf="t.isActive" d="M10.97 4.97a.75.75 0 011.07 1.05l-3.99 4.99a.75.75 0 01-1.08.02L4.324 8.384a.75.75 0 111.06-1.06l2.094 2.093 3.473-4.425z"/>
                      </svg>
                    </button>
                    <button class="btn btn-sm btn-icon btn-icon-danger" title="Delete" (click)="openDeleteDialog(t)">
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path fill-rule="evenodd" d="M14.5 3a1 1 0 01-1 1H13v9a2 2 0 01-2 2H5a2 2 0 01-2-2V4h-.5a1 1 0 01-1-1V2a1 1 0 011-1H6a1 1 0 011-1h2a1 1 0 011 1h3.5a1 1 0 011 1v1z"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="templates().length === 0">
                <td colspan="7" class="text-center py-5 text-secondary">No templates found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      #confirmDialog
      title="Delete Template"
      [message]="'Delete template: ' + (selectedTemplate()?.title ?? '') + '?'"
      (confirmed)="confirmDelete()">
    </app-confirm-dialog>
  `,
  styles: [`
    .btn-icon {
      width: 30px; height: 30px; padding: 0; border-radius: 6px;
      display: inline-flex; align-items: center; justify-content: center;
      background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2);
      color: var(--primary); transition: all 0.2s; text-decoration: none;
    }
    .btn-icon-danger { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.2); color: #ef4444; }
    .btn-icon-warning { background: rgba(245,158,11,0.1); border-color: rgba(245,158,11,0.2); color: #f59e0b; }
    .btn-icon-success { background: rgba(16,185,129,0.1); border-color: rgba(16,185,129,0.2); color: #10b981; }
    .fw-500 { font-weight: 500; }
  `]
})
export class TemplateListComponent implements OnInit {
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  private templateService = inject(TemplateService);
  private toastr = inject(ToastrService);

  templates = signal<TemplateList[]>([]);
  selectedTemplate = signal<TemplateList | null>(null);

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.templateService.getAll().subscribe({
      next: (data) => this.templates.set(data),
      error: () => this.toastr.error('Failed to load templates')
    });
  }

  toggleActive(t: TemplateList): void {
    this.templateService.toggleActive(t.id).subscribe({
      next: () => { this.toastr.success('Template status updated'); this.loadTemplates(); },
      error: () => this.toastr.error('Failed to update template')
    });
  }

  openDeleteDialog(t: TemplateList): void {
    this.selectedTemplate.set(t);
    this.confirmDialog.open();
  }

  confirmDelete(): void {
    const t = this.selectedTemplate();
    if (!t) return;
    this.templateService.delete(t.id).subscribe({
      next: () => { this.toastr.success('Template deleted'); this.loadTemplates(); },
      error: () => this.toastr.error('Failed to delete template')
    });
  }
}
