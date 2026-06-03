import { Component, Input, Output, EventEmitter, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { DepartmentService } from '../../../core/services/department.service';
import { RoleService } from '../../../core/services/role.service';
import { User, CreateUserDto, UpdateUserDto } from '../../../core/models/user.model';
import { Department } from '../../../core/models/department.model';
import { Role } from '../../../core/models/role.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal fade show d-block" tabindex="-1" *ngIf="isVisible()" style="background: rgba(0,0,0,0.6);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content modal-dark">
          <div class="modal-header">
            <h5 class="modal-title">{{ isEdit() ? 'Edit User' : 'Add User' }}</h5>
            <button type="button" class="btn-close" (click)="close()"></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="form">
              <!-- Full Name -->
              <div class="mb-3">
                <label class="form-label">Full Name *</label>
                <input type="text" formControlName="fullName"
                  class="form-control form-control-dark"
                  [class.is-invalid]="isInvalid('fullName')"
                  placeholder="Enter full name">
                <div class="invalid-feedback">Full name is required</div>
              </div>
              <!-- Email -->
              <div class="mb-3">
                <label class="form-label">Email *</label>
                <input type="email" formControlName="email"
                  class="form-control form-control-dark"
                  [class.is-invalid]="isInvalid('email')"
                  placeholder="Enter email">
                <div class="invalid-feedback">
                  <span *ngIf="form.get('email')?.errors?.['required']">Email is required</span>
                  <span *ngIf="form.get('email')?.errors?.['email']">Enter a valid email</span>
                </div>
              </div>
              <!-- Password (create only) -->
              <div class="mb-3" *ngIf="!isEdit()">
                <label class="form-label">Password *</label>
                <input type="password" formControlName="password"
                  class="form-control form-control-dark"
                  [class.is-invalid]="isInvalid('password')"
                  placeholder="Min 6 characters">
                <div class="invalid-feedback">
                  <span *ngIf="form.get('password')?.errors?.['required']">Password is required</span>
                  <span *ngIf="form.get('password')?.errors?.['minlength']">Min 6 characters</span>
                </div>
              </div>
              <!-- Role -->
              <div class="mb-3">
                <label class="form-label">Role *</label>
                <select formControlName="roleId"
                  class="form-select form-select-dark"
                  [class.is-invalid]="isInvalid('roleId')">
                  <option value="">Select role</option>
                  <option *ngFor="let r of roles()" [value]="r.id">{{ r.name }}</option>
                </select>
                <div class="invalid-feedback">Role is required</div>
              </div>
              <!-- Department -->
              <div class="mb-3">
                <label class="form-label">Department *</label>
                <select formControlName="departmentId"
                  class="form-select form-select-dark"
                  [class.is-invalid]="isInvalid('departmentId')">
                  <option value="">Select department</option>
                  <option *ngFor="let d of departments()" [value]="d.id">{{ d.name }}</option>
                </select>
                <div class="invalid-feedback">Department is required</div>
              </div>
              <!-- Active toggle (edit only) -->
              <div class="mb-3" *ngIf="isEdit()">
                <div class="form-check form-switch">
                  <input type="checkbox" formControlName="isActive" class="form-check-input" id="isActiveCheck">
                  <label class="form-check-label" for="isActiveCheck">Active</label>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="close()">Cancel</button>
            <button type="button" class="btn btn-primary" (click)="onSave()" [disabled]="saving()">
              <span *ngIf="saving()" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving() ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class UserFormComponent implements OnInit {
  @Output() saved = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private deptService = inject(DepartmentService);
  private roleService = inject(RoleService);

  isVisible = signal(false);
  isEdit = signal(false);
  saving = signal(false);
  editUserId = signal<number | null>(null);
  departments = signal<Department[]>([]);
  roles = signal<Role[]>([]);

  form = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(6)]],
    roleId: ['', Validators.required],
    departmentId: ['', Validators.required],
    isActive: [true]
  });

  ngOnInit(): void {
    this.deptService.getAll().subscribe(d => this.departments.set(d));
    this.roleService.getAll().subscribe(r => this.roles.set(r));
  }

  open(user: User | null): void {
    this.isEdit.set(!!user);
    this.form.reset();

    if (user) {
      this.editUserId.set(user.id);
      this.form.patchValue({
        fullName: user.fullName,
        email: user.email,
        roleId: user.roleId as any,
        departmentId: user.departmentId as any,
        isActive: user.isActive
      });
      this.form.get('password')?.clearValidators();
    } else {
      this.editUserId.set(null);
      this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    }
    this.form.get('password')?.updateValueAndValidity();
    this.isVisible.set(true);
  }

  close(): void {
    this.isVisible.set(false);
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  onSave(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving.set(true);
    const v = this.form.value;

    if (this.isEdit()) {
      const dto: UpdateUserDto = {
        fullName: v.fullName!,
        email: v.email!,
        roleId: Number(v.roleId),
        departmentId: Number(v.departmentId),
        isActive: v.isActive ?? true
      };
      this.userService.update(this.editUserId()!, dto).subscribe({
        next: () => { this.saving.set(false); this.close(); this.saved.emit(); },
        error: () => this.saving.set(false)
      });
    } else {
      const dto: CreateUserDto = {
        fullName: v.fullName!,
        email: v.email!,
        password: v.password!,
        roleId: Number(v.roleId),
        departmentId: Number(v.departmentId)
      };
      this.userService.create(dto).subscribe({
        next: () => { this.saving.set(false); this.close(); this.saved.emit(); },
        error: () => this.saving.set(false)
      });
    }
  }
}
