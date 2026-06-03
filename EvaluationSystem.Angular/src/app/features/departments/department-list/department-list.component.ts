import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { DepartmentService } from '../../../core/services/department.service';
import { Department, CreateDepartmentDto } from '../../../core/models/department.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageHeaderComponent, ConfirmDialogComponent],
  template: `
    <div class="fade-in">
      <app-page-header title="Departments" subtitle="Manage organizational departments">
        <button class="btn btn-primary" (click)="openCreateForm()">
          <svg width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
            <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z"/>
          </svg>
          Add Department
        </button>
      </app-page-header>

      <!-- Add/Edit Form -->
      <div class="card-dark p-4 mb-4" *ngIf="showForm()">
        <h6 class="mb-3">{{ editId() ? 'Edit Department' : 'New Department' }}</h6>
        <form [formGroup]="form" (ngSubmit)="onSave()">
          <div class="row g-3 align-items-end">
            <div class="col-md-4">
              <label class="form-label">Name *</label>
              <input type="text" formControlName="name"
                class="form-control form-control-dark"
                [class.is-invalid]="isInvalid('name')"
                placeholder="Department name">
              <div class="invalid-feedback">Name is required</div>
            </div>
            <div class="col-md-6">
              <label class="form-label">Description</label>
              <input type="text" formControlName="description"
                class="form-control form-control-dark"
                placeholder="Optional description">
            </div>
            <div class="col-md-2 d-flex gap-2">
              <button type="submit" class="btn btn-primary flex-fill" [disabled]="saving()">
                <span *ngIf="saving()" class="spinner-border spinner-border-sm"></span>
                <span *ngIf="!saving()">Save</span>
              </button>
              <button type="button" class="btn btn-secondary" (click)="cancelForm()">✕</button>
            </div>
          </div>
        </form>
      </div>

      <!-- Table -->
      <div class="card-dark">
        <div class="table-responsive">
          <table class="table table-dark-custom mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Description</th>
                <th>Users</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let dept of departments(); let i = index">
                <td class="text-secondary">{{ i + 1 }}</td>
                <td class="fw-500">{{ dept.name }}</td>
                <td class="text-secondary">{{ dept.description || '—' }}</td>
                <td>
                  <span class="badge badge-inprogress px-2 py-1">{{ dept.userCount }}</span>
                </td>
                <td>
                  <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-icon" (click)="openEditForm(dept)" title="Edit">
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M12.146.146a.5.5 0 01.708 0l3 3a.5.5 0 010 .708l-10 10a.5.5 0 01-.168.11l-5 2a.5.5 0 01-.65-.65l2-5a.5.5 0 01.11-.168l10-10z"/>
                      </svg>
                    </button>
                    <button class="btn btn-sm btn-icon btn-icon-danger" (click)="openDeleteDialog(dept)" title="Delete">
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path fill-rule="evenodd" d="M14.5 3a1 1 0 01-1 1H13v9a2 2 0 01-2 2H5a2 2 0 01-2-2V4h-.5a1 1 0 01-1-1V2a1 1 0 011-1H6a1 1 0 011-1h2a1 1 0 011 1h3.5a1 1 0 011 1v1z"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="departments().length === 0">
                <td colspan="5" class="text-center py-5 text-secondary">No departments found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      #confirmDialog
      title="Delete Department"
      [message]="'Delete department: ' + (selectedDept()?.name ?? '') + '?'"
      (confirmed)="confirmDelete()">
    </app-confirm-dialog>
  `,
  styles: [`
    .btn-icon {
      width: 30px; height: 30px; padding: 0; border-radius: 6px;
      display: inline-flex; align-items: center; justify-content: center;
      background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2);
      color: var(--primary); transition: all 0.2s;
    }
    .btn-icon-danger { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.2); color: #ef4444; }
    .fw-500 { font-weight: 500; }
  `]
})
export class DepartmentListComponent implements OnInit {
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  private deptService = inject(DepartmentService);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);

  departments = signal<Department[]>([]);
  showForm = signal(false);
  editId = signal<number | null>(null);
  selectedDept = signal<Department | null>(null);
  saving = signal(false);

  form = this.fb.group({
    name: ['', Validators.required],
    description: ['']
  });

  ngOnInit(): void {
    this.loadDepts();
  }

  loadDepts(): void {
    this.deptService.getAll().subscribe({
      next: (data) => this.departments.set(data),
      error: () => this.toastr.error('Failed to load departments')
    });
  }

  openCreateForm(): void {
    this.editId.set(null);
    this.form.reset();
    this.showForm.set(true);
  }

  openEditForm(dept: Department): void {
    this.editId.set(dept.id);
    this.form.patchValue({ name: dept.name, description: dept.description ?? '' });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.form.reset();
  }

  isInvalid(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c?.touched);
  }

  onSave(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving.set(true);
    const dto: CreateDepartmentDto = {
      name: this.form.value.name!,
      description: this.form.value.description ?? undefined
    };

    const obs = this.editId()
      ? this.deptService.update(this.editId()!, dto)
      : this.deptService.create(dto);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.toastr.success('Department saved');
        this.cancelForm();
        this.loadDepts();
      },
      error: () => this.saving.set(false)
    });
  }

  openDeleteDialog(dept: Department): void {
    this.selectedDept.set(dept);
    this.confirmDialog.open();
  }

  confirmDelete(): void {
    const d = this.selectedDept();
    if (!d) return;
    this.deptService.delete(d.id).subscribe({
      next: () => { this.toastr.success('Department deleted'); this.loadDepts(); },
      error: () => this.toastr.error('Failed to delete department')
    });
  }
}
