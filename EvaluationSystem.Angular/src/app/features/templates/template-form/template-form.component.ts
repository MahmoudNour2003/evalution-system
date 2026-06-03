import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TemplateService } from '../../../core/services/template.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-template-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, PageHeaderComponent],
  template: `
    <div class="fade-in">
      <app-page-header
        [title]="isEdit() ? 'Edit Template' : 'New Template'"
        subtitle="Configure evaluation sections and criteria">
        <div class="d-flex gap-2">
          <a routerLink="/templates" class="btn btn-secondary">Cancel</a>
          <button class="btn btn-primary" (click)="onSave()" [disabled]="saving()">
            <span *ngIf="saving()" class="spinner-border spinner-border-sm me-2"></span>
            {{ saving() ? 'Saving...' : 'Save Template' }}
          </button>
        </div>
      </app-page-header>

      <form [formGroup]="form">
        <!-- Template Header -->
        <div class="card-dark p-4 mb-4">
          <h6 class="mb-3 text-secondary small text-uppercase">Template Details</h6>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">Title *</label>
              <input type="text" formControlName="title"
                class="form-control form-control-dark"
                [class.is-invalid]="isInvalid('title')"
                placeholder="Template title">
              <div class="invalid-feedback">Title is required</div>
            </div>
            <div class="col-md-6">
              <label class="form-label">Description</label>
              <input type="text" formControlName="description"
                class="form-control form-control-dark"
                placeholder="Optional description">
            </div>
          </div>
        </div>

        <!-- Sections -->
        <div formArrayName="sections">
          <div *ngFor="let section of sectionsArray.controls; let si = index" [formGroupName]="si" class="card-dark p-4 mb-4">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <h6 class="mb-0 text-secondary small text-uppercase">Section {{ si + 1 }}</h6>
              <button type="button" class="btn btn-sm btn-outline-danger" (click)="removeSection(si)">
                Remove Section
              </button>
            </div>
            <div class="row g-3 mb-4">
              <div class="col-md-5">
                <label class="form-label">Section Title *</label>
                <input type="text" formControlName="title"
                  class="form-control form-control-dark"
                  placeholder="Section title">
              </div>
              <div class="col-md-5">
                <label class="form-label">Description</label>
                <input type="text" formControlName="description"
                  class="form-control form-control-dark"
                  placeholder="Optional">
              </div>
              <div class="col-md-2">
                <label class="form-label">Order</label>
                <input type="number" formControlName="orderNo"
                  class="form-control form-control-dark"
                  min="1">
              </div>
            </div>

            <!-- Criteria -->
            <div class="criteria-list">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-secondary small fw-500">Criteria</span>
                <button type="button" class="btn btn-sm btn-outline-primary" (click)="addCriterion(si)">
                  + Add Criterion
                </button>
              </div>

              <div formArrayName="criteria">
                <div *ngFor="let crit of getCriteria(si).controls; let ci = index"
                  [formGroupName]="ci"
                  class="criterion-card p-3 mb-3">
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="text-secondary small">Criterion {{ ci + 1 }}</span>
                    <button type="button" class="btn btn-sm btn-icon-sm btn-icon-danger" (click)="removeCriterion(si, ci)">✕</button>
                  </div>
                  <div class="row g-2">
                    <div class="col-md-4">
                      <label class="form-label small">Title *</label>
                      <input type="text" formControlName="title"
                        class="form-control form-control-dark form-control-sm"
                        placeholder="Criterion title">
                    </div>
                    <div class="col-md-3">
                      <label class="form-label small">Question Type *</label>
                      <select formControlName="questionType"
                        class="form-select form-select-dark form-select-sm"
                        (change)="onTypeChange(si, ci, $event)">
                        <option value="Rating">Rating (1-5)</option>
                        <option value="YesNo">Yes/No</option>
                        <option value="Text">Text</option>
                      </select>
                    </div>
                    <div class="col-md-2">
                      <label class="form-label small">Max Score</label>
                      <input type="number" formControlName="maxScore"
                        class="form-control form-control-dark form-control-sm"
                        min="0">
                    </div>
                    <div class="col-md-2">
                      <label class="form-label small">Weight</label>
                      <input type="number" formControlName="weight"
                        class="form-control form-control-dark form-control-sm"
                        min="0" max="100">
                    </div>
                    <div class="col-md-1 d-flex align-items-end justify-content-center pb-1">
                      <div class="form-check">
                        <input type="checkbox" formControlName="isRequired" class="form-check-input">
                        <label class="form-check-label small">Req</label>
                      </div>
                    </div>
                  </div>
                  <div class="mt-2">
                    <label class="form-label small">Description</label>
                    <input type="text" formControlName="description"
                      class="form-control form-control-dark form-control-sm"
                      placeholder="Optional description">
                  </div>
                </div>

                <div *ngIf="getCriteria(si).length === 0" class="text-center text-secondary py-3 empty-criteria">
                  No criteria yet. Click "Add Criterion" to start.
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Add Section -->
        <div class="text-center py-3">
          <button type="button" class="btn btn-outline-primary" (click)="addSection()">
            <svg width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
              <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z"/>
            </svg>
            Add Section
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .criterion-card {
      background: rgba(15,23,42,0.5);
      border: 1px solid var(--border-color);
      border-radius: 8px;
    }
    .empty-criteria {
      background: rgba(99,102,241,0.05);
      border: 1px dashed var(--border-color);
      border-radius: 8px;
    }
    .btn-icon-sm {
      width: 24px; height: 24px; padding: 0; border-radius: 4px;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 0.75rem; border: 1px solid;
    }
    .btn-icon-danger { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.3); color: #ef4444; }
    .fw-500 { font-weight: 500; }
    .btn-outline-primary { border-color: var(--primary); color: var(--primary); }
    .btn-outline-primary:hover { background: rgba(99,102,241,0.1); color: var(--primary); }
    .btn-outline-danger { border-color: #ef4444; color: #ef4444; font-size: 0.8rem; }
    .btn-outline-danger:hover { background: rgba(239,68,68,0.1); color: #ef4444; }
  `]
})
export class TemplateFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private templateService = inject(TemplateService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  isEdit = signal(false);
  saving = signal(false);
  templateId = signal<number | null>(null);

  form = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    sections: this.fb.array([])
  });

  get sectionsArray(): FormArray {
    return this.form.get('sections') as FormArray;
  }

  getCriteria(sectionIndex: number): FormArray {
    return this.sectionsArray.at(sectionIndex).get('criteria') as FormArray;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.templateId.set(Number(id));
      this.loadTemplate(Number(id));
    }
  }

  loadTemplate(id: number): void {
    this.templateService.getById(id).subscribe({
      next: (t) => {
        this.form.patchValue({ title: t.title, description: t.description ?? '' });
        t.sections.forEach(s => {
          const sg = this.createSectionGroup(s.title, s.description ?? '', s.orderNo);
          s.criteria.forEach(c => {
            (sg.get('criteria') as FormArray).push(
              this.createCriterionGroup(c.title, c.description ?? '', c.questionType, c.maxScore, c.weight, c.isRequired, c.orderNo)
            );
          });
          this.sectionsArray.push(sg);
        });
      },
      error: () => this.toastr.error('Failed to load template')
    });
  }

  addSection(): void {
    this.sectionsArray.push(this.createSectionGroup('', '', this.sectionsArray.length + 1));
  }

  removeSection(i: number): void {
    this.sectionsArray.removeAt(i);
  }

  createSectionGroup(title = '', desc = '', order = 1): FormGroup {
    return this.fb.group({
      title: [title, Validators.required],
      description: [desc],
      orderNo: [order],
      criteria: this.fb.array([])
    });
  }

  addCriterion(si: number): void {
    const criteria = this.getCriteria(si);
    criteria.push(this.createCriterionGroup('', '', 'Rating', 5, 1, true, criteria.length + 1));
  }

  removeCriterion(si: number, ci: number): void {
    this.getCriteria(si).removeAt(ci);
  }

  createCriterionGroup(title = '', desc = '', type = 'Rating', maxScore = 5, weight = 1, isRequired = true, orderNo = 1): FormGroup {
    return this.fb.group({
      title: [title, Validators.required],
      description: [desc],
      questionType: [type],
      maxScore: [{ value: maxScore, disabled: type === 'Text' }],
      weight: [weight],
      isRequired: [isRequired],
      orderNo: [orderNo]
    });
  }

  onTypeChange(si: number, ci: number, event: Event): void {
    const type = (event.target as HTMLSelectElement).value;
    const ctrl = this.getCriteria(si).at(ci).get('maxScore');
    if (type === 'Text') {
      ctrl?.disable();
      ctrl?.setValue(0);
    } else {
      ctrl?.enable();
      ctrl?.setValue(type === 'YesNo' ? 1 : 5);
    }
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  onSave(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving.set(true);
    const v = this.form.getRawValue();

    if (this.isEdit()) {
      this.templateService.update(this.templateId()!, { title: v.title!, description: v.description ?? undefined }).subscribe({
        next: () => {
          this.templateService.saveFullTemplate(this.templateId()!, v.sections as any[]).subscribe({
            next: () => {
              this.saving.set(false);
              this.toastr.success('Template updated');
              this.router.navigate(['/templates']);
            },
            error: () => {
              this.saving.set(false);
              this.toastr.success('Template header updated (sections may need manual update)');
              this.router.navigate(['/templates']);
            }
          });
        },
        error: () => this.saving.set(false)
      });
    } else {
      this.templateService.create({ title: v.title!, description: v.description ?? undefined }).subscribe({
        next: (created) => {
          this.templateService.saveFullTemplate(created.id, v.sections as any[]).subscribe({
            next: () => {
              this.saving.set(false);
              this.toastr.success('Template created');
              this.router.navigate(['/templates']);
            },
            error: () => {
              this.saving.set(false);
              this.toastr.success('Template created (sections may need to be added via API)');
              this.router.navigate(['/templates']);
            }
          });
        },
        error: () => this.saving.set(false)
      });
    }
  }
}
