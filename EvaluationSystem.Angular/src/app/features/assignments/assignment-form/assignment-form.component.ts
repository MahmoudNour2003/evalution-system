import { Component, Output, EventEmitter, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AssignmentService } from '../../../core/services/assignment.service';
import { TemplateService } from '../../../core/services/template.service';
import { UserService } from '../../../core/services/user.service';
import { TemplateList } from '../../../core/models/template.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-assignment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal fade show d-block" tabindex="-1" *ngIf="isVisible()" style="background: rgba(0,0,0,0.6);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content modal-dark">
          <div class="modal-header">
            <h5 class="modal-title">Create Assignment</h5>
            <button type="button" class="btn-close" (click)="close()"></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="form">
              <!-- Template -->
              <div class="mb-3">
                <label class="form-label">Template *</label>
                <select formControlName="templateId"
                  class="form-select form-select-dark"
                  [class.is-invalid]="isInvalid('templateId')">
                  <option value="">Select active template</option>
                  <option *ngFor="let t of templates()" [value]="t.id">{{ t.title }}</option>
                </select>
                <div class="invalid-feedback">Template is required</div>
              </div>
              <!-- Evaluator -->
              <div class="mb-3">
                <label class="form-label">Evaluator *</label>
                <select formControlName="evaluatorId"
                  class="form-select form-select-dark"
                  [class.is-invalid]="isInvalid('evaluatorId')">
                  <option value="">Select evaluator</option>
                  <option *ngFor="let u of evaluators()" [value]="u.id">{{ u.fullName }}</option>
                </select>
                <div class="invalid-feedback">Evaluator is required</div>
              </div>
              <!-- Evaluatee -->
              <div class="mb-3">
                <label class="form-label">Evaluatee *</label>
                <select formControlName="evaluateeId"
                  class="form-select form-select-dark"
                  [class.is-invalid]="isInvalid('evaluateeId')">
                  <option value="">Select evaluatee</option>
                  <option *ngFor="let u of evaluatees()" [value]="u.id">{{ u.fullName }}</option>
                </select>
                <div class="invalid-feedback">Evaluatee is required</div>
              </div>
              <!-- Due Date -->
              <div class="mb-3">
                <label class="form-label">Due Date *</label>
                <input type="date" formControlName="dueDate"
                  class="form-control form-control-dark"
                  [class.is-invalid]="isInvalid('dueDate')"
                  [min]="today">
                <div class="invalid-feedback">Due date is required</div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="close()">Cancel</button>
            <button type="button" class="btn btn-primary" (click)="onSave()" [disabled]="saving()">
              <span *ngIf="saving()" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving() ? 'Creating...' : 'Create' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AssignmentFormComponent implements OnInit {
  @Output() saved = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private assignmentService = inject(AssignmentService);
  private templateService = inject(TemplateService);
  private userService = inject(UserService);
  private toastr = inject(ToastrService);

  isVisible = signal(false);
  saving = signal(false);
  templates = signal<TemplateList[]>([]);
  evaluators = signal<User[]>([]);
  evaluatees = signal<User[]>([]);
  today = new Date().toISOString().split('T')[0];

  form = this.fb.group({
    templateId: ['', Validators.required],
    evaluatorId: ['', Validators.required],
    evaluateeId: ['', Validators.required],
    dueDate: ['', Validators.required]
  });

  ngOnInit(): void {
    this.templateService.getAll().subscribe(t => this.templates.set(t.filter(x => x.isActive)));
    this.userService.getByRole('Evaluator').subscribe(u => this.evaluators.set(u));
    this.userService.getByRole('Evaluatee').subscribe(u => this.evaluatees.set(u));
  }

  open(): void {
    this.form.reset();
    this.isVisible.set(true);
  }

  close(): void {
    this.isVisible.set(false);
  }

  isInvalid(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c?.touched);
  }

  onSave(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving.set(true);
    const v = this.form.value;
    this.assignmentService.create({
      templateId: Number(v.templateId),
      evaluatorId: Number(v.evaluatorId),
      evaluateeId: Number(v.evaluateeId),
      dueDate: v.dueDate!
    }).subscribe({
      next: () => { this.saving.set(false); this.close(); this.saved.emit(); },
      error: () => this.saving.set(false)
    });
  }
}
