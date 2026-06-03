import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/user.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { UserFormComponent } from '../user-form/user-form.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ConfirmDialogComponent, UserFormComponent],
  template: `
    <div class="fade-in">
      <app-page-header title="Users" subtitle="Manage system users">
        <button class="btn btn-primary" (click)="openCreateModal()">
          <svg width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
            <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z"/>
          </svg>
          Add User
        </button>
      </app-page-header>

      <!-- Search -->
      <div class="card-dark p-4 mb-4">
        <div class="row g-3 align-items-center">
          <div class="col-md-6">
            <div class="input-wrapper">
              <span class="search-icon">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M11.742 10.344a6.5 6.5 0 10-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 001.415-1.414l-3.85-3.85a1.007 1.007 0 00-.115-.099zm-5.242 1.656a5.5 5.5 0 110-11 5.5 5.5 0 010 11z"/>
                </svg>
              </span>
              <input
                type="text"
                [(ngModel)]="searchQuery"
                (ngModelChange)="applyFilter()"
                class="form-control form-control-dark ps-5"
                placeholder="Search by name or email..."
              />
            </div>
          </div>
          <div class="col-md-3">
            <select class="form-select form-select-dark" [(ngModel)]="filterRole" (change)="applyFilter()">
              <option value="">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Evaluator">Evaluator</option>
              <option value="Reviewer">Reviewer</option>
              <option value="Evaluatee">Evaluatee</option>
            </select>
          </div>
          <div class="col-md-3 text-end">
            <span class="text-secondary small">{{ filteredUsers().length }} users</span>
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="card-dark">
        <div class="table-responsive">
          <table class="table table-dark-custom mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of filteredUsers()">
                <td>
                  <div class="d-flex align-items-center gap-3">
                    <div class="user-avatar">{{ getInitials(user.fullName) }}</div>
                    <span class="fw-500">{{ user.fullName }}</span>
                  </div>
                </td>
                <td class="text-secondary">{{ user.email }}</td>
                <td>
                  <span class="role-badge" [ngClass]="getRoleClass(user.roleName)">
                    {{ user.roleName }}
                  </span>
                </td>
                <td class="text-secondary">{{ user.departmentName }}</td>
                <td>
                  <span class="badge" [ngClass]="user.isActive ? 'badge-reviewed' : 'badge-rejected'">
                    {{ user.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>
                  <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-icon" title="Edit" (click)="openEditModal(user)">
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M12.146.146a.5.5 0 01.708 0l3 3a.5.5 0 010 .708l-10 10a.5.5 0 01-.168.11l-5 2a.5.5 0 01-.65-.65l2-5a.5.5 0 01.11-.168l10-10zM11.207 2.5L13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.5h.293l6.5-6.5zm-9.761 5.175l-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 015 12.5V12h-.5a.5.5 0 01-.5-.5V11h-.5a.5.5 0 01-.468-.325z"/>
                      </svg>
                    </button>
                    <button
                      class="btn btn-sm btn-icon"
                      [class.btn-icon-warning]="user.isActive"
                      [class.btn-icon-success]="!user.isActive"
                      [title]="user.isActive ? 'Deactivate' : 'Activate'"
                      (click)="toggleActive(user)">
                      <svg *ngIf="user.isActive" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 118 1a7 7 0 010 14zm0 1A8 8 0 108 0a8 8 0 000 16z"/>
                        <path d="M6.271 5.055a.5.5 0 01.52.038L11 8l-4.209 2.907a.5.5 0 01-.791-.407V5.5a.5.5 0 01.271-.445z"/>
                      </svg>
                      <svg *ngIf="!user.isActive" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M10.97 4.97a.75.75 0 011.07 1.05l-3.99 4.99a.75.75 0 01-1.08.02L4.324 8.384a.75.75 0 111.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 01.02-.022z"/>
                        <path d="M8 15A7 7 0 118 1a7 7 0 010 14zm0 1A8 8 0 108 0a8 8 0 000 16z"/>
                      </svg>
                    </button>
                    <button class="btn btn-sm btn-icon btn-icon-danger" title="Delete" (click)="openDeleteDialog(user)">
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M5.5 5.5A.5.5 0 016 6v6a.5.5 0 01-1 0V6a.5.5 0 01.5-.5zm2.5 0a.5.5 0 01.5.5v6a.5.5 0 01-1 0V6a.5.5 0 01.5-.5zm3 .5a.5.5 0 00-1 0v6a.5.5 0 001 0V6z"/>
                        <path fill-rule="evenodd" d="M14.5 3a1 1 0 01-1 1H13v9a2 2 0 01-2 2H5a2 2 0 01-2-2V4h-.5a1 1 0 01-1-1V2a1 1 0 011-1H6a1 1 0 011-1h2a1 1 0 011 1h3.5a1 1 0 011 1v1zM4.118 4L4 4.059V13a1 1 0 001 1h6a1 1 0 001-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="filteredUsers().length === 0">
                <td colspan="6" class="text-center py-5 text-secondary">
                  <svg width="40" height="40" fill="currentColor" class="mb-3" viewBox="0 0 16 16">
                    <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 100-6 3 3 0 000 6z"/>
                  </svg>
                  <p class="mb-0">No users found</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- User Form Modal -->
    <app-user-form
      #userFormModal
      (saved)="onUserSaved()">
    </app-user-form>

    <!-- Confirm Delete Dialog -->
    <app-confirm-dialog
      #confirmDialog
      title="Delete User"
      [message]="'Are you sure you want to delete ' + (selectedUser()?.fullName ?? 'this user') + '?'"
      confirmText="Delete"
      (confirmed)="confirmDelete()">
    </app-confirm-dialog>
  `,
  styles: [`
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.7rem;
      font-weight: 700;
      color: white;
      flex-shrink: 0;
    }
    .role-badge {
      padding: 3px 10px;
      border-radius: 10px;
      font-size: 0.75rem;
      font-weight: 500;
    }
    .role-admin { background: rgba(239,68,68,0.1); color: #ef4444; }
    .role-evaluator { background: rgba(59,130,246,0.1); color: #3b82f6; }
    .role-reviewer { background: rgba(139,92,246,0.1); color: #8b5cf6; }
    .role-evaluatee { background: rgba(16,185,129,0.1); color: #10b981; }
    .btn-icon {
      width: 30px;
      height: 30px;
      padding: 0;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: rgba(99,102,241,0.1);
      border: 1px solid rgba(99,102,241,0.2);
      color: var(--primary);
      transition: all 0.2s;
    }
    .btn-icon:hover { background: rgba(99,102,241,0.2); color: var(--primary); }
    .btn-icon-danger { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.2); color: #ef4444; }
    .btn-icon-danger:hover { background: rgba(239,68,68,0.2); color: #ef4444; }
    .btn-icon-warning { background: rgba(245,158,11,0.1); border-color: rgba(245,158,11,0.2); color: #f59e0b; }
    .btn-icon-success { background: rgba(16,185,129,0.1); border-color: rgba(16,185,129,0.2); color: #10b981; }
    .search-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-secondary);
      display: flex;
      pointer-events: none;
    }
    .input-wrapper { position: relative; }
    .fw-500 { font-weight: 500; }
  `]
})
export class UserListComponent implements OnInit {
  @ViewChild('userFormModal') userFormModal!: UserFormComponent;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  private userService = inject(UserService);
  private toastr = inject(ToastrService);

  users = signal<User[]>([]);
  selectedUser = signal<User | null>(null);
  searchQuery = '';
  filterRole = '';

  filteredUsers = signal<User[]>([]);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getAll().subscribe({
      next: (data) => {
        this.users.set(data);
        this.applyFilter();
      },
      error: () => this.toastr.error('Failed to load users')
    });
  }

  applyFilter(): void {
    let filtered = this.users();
    const q = this.searchQuery.toLowerCase();
    if (q) {
      filtered = filtered.filter(u =>
        u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    if (this.filterRole) {
      filtered = filtered.filter(u => u.roleName === this.filterRole);
    }
    this.filteredUsers.set(filtered);
  }

  openCreateModal(): void {
    this.selectedUser.set(null);
    this.userFormModal.open(null);
  }

  openEditModal(user: User): void {
    this.selectedUser.set(user);
    this.userFormModal.open(user);
  }

  toggleActive(user: User): void {
    this.userService.toggleActive(user.id).subscribe({
      next: () => {
        this.toastr.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
        this.loadUsers();
      },
      error: () => this.toastr.error('Failed to update user status')
    });
  }

  openDeleteDialog(user: User): void {
    this.selectedUser.set(user);
    this.confirmDialog.open();
  }

  confirmDelete(): void {
    const user = this.selectedUser();
    if (!user) return;
    this.userService.delete(user.id).subscribe({
      next: () => {
        this.toastr.success('User deleted successfully');
        this.loadUsers();
      },
      error: () => this.toastr.error('Failed to delete user')
    });
  }

  onUserSaved(): void {
    this.loadUsers();
    this.toastr.success('User saved successfully');
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getRoleClass(role: string): string {
    const map: Record<string, string> = {
      Admin: 'role-admin',
      Evaluator: 'role-evaluator',
      Reviewer: 'role-reviewer',
      Evaluatee: 'role-evaluatee',
    };
    return map[role] ?? '';
  }
}
