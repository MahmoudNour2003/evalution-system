import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AssignmentService } from '../../../core/services/assignment.service';
import { EvaluationService } from '../../../core/services/evaluation.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { AssignmentDetail } from '../../../core/models/assignment.model';
import { EvaluationResult, EvaluationResponseDto } from '../../../core/models/evaluation.model';

@Component({
  selector: 'app-evaluation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <div class="fade-in mb-5">
      <div class="d-flex align-items-center justify-content-between mb-4">
        <app-page-header
          [title]="assignment() ? 'Evaluation: ' + assignment()!.templateName : 'Fill Evaluation'"
          [subtitle]="assignment() ? 'Evaluating ' + assignment()!.evaluateeName + ' • Assigned to ' + assignment()!.evaluatorName : ''">
        </app-page-header>
        <button class="btn btn-outline-secondary" routerLink="/my-evaluations">
          Back to List
        </button>
      </div>

      <div *ngIf="loading()" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="text-secondary mt-3">Loading evaluation template...</p>
      </div>

      <div *ngIf="!loading() && assignment()">
        <!-- Read-only results if already submitted/reviewed -->
        <div class="card-dark p-4 mb-4 border-success animate__animated animate__fadeIn" *ngIf="isCompleted() && result()">
          <h4 class="text-success mb-3 d-flex align-items-center gap-2">
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
              <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
            </svg>
            Evaluation Completed
          </h4>
          <div class="row g-4">
            <div class="col-sm-6 col-md-3">
              <div class="text-secondary small">Total Score</div>
              <div class="fs-3 fw-bold">{{ result()!.totalScore }} / {{ result()!.maxPossibleScore }}</div>
            </div>
            <div class="col-sm-6 col-md-3">
              <div class="text-secondary small">Percentage</div>
              <div class="fs-3 fw-bold text-primary">{{ result()!.percentage }}%</div>
            </div>
            <div class="col-sm-6 col-md-3">
              <div class="text-secondary small">Calculated Grade</div>
              <div class="fs-3 fw-bold"><span class="badge badge-reviewed px-3">{{ result()!.grade }}</span></div>
            </div>
            <div class="col-sm-6 col-md-3" *ngIf="review()">
              <div class="text-secondary small">Review Status</div>
              <div class="fs-3 fw-bold">
                <app-status-badge [status]="review()!.status"></app-status-badge>
              </div>
            </div>
          </div>
          <div class="mt-4 pt-3 border-top border-secondary" *ngIf="review()?.reviewComment">
            <div class="text-secondary small">Reviewer Comments</div>
            <p class="mb-0 text-light mt-1 italic">"{{ review()!.reviewComment }}"</p>
          </div>
        </div>

        <form [formGroup]="evalForm" (ngSubmit)="onSubmit()" *ngIf="!isCompleted()">
          <!-- Section Tabs or Scrolling Panels -->
          <div class="card-dark p-4 mb-4" *ngFor="let section of assignment()!.template.sections; let sIdx = index">
            <h4 class="section-title mb-1 text-primary">
              Section {{ sIdx + 1 }}: {{ section.title }}
            </h4>
            <p class="text-secondary small mb-4" *ngIf="section.description">{{ section.description }}</p>

            <div class="criteria-container">
              <div class="criterion-item p-3 mb-3 border-bottom-custom" *ngFor="let criterion of section.criteria">
                <div class="row g-3">
                  <div class="col-md-7">
                    <h5 class="criterion-title mb-1 text-light">
                      {{ criterion.title }}
                      <span class="text-danger" *ngIf="criterion.isRequired">*</span>
                    </h5>
                    <p class="text-secondary small mb-0" *ngIf="criterion.description">{{ criterion.description }}</p>
                    <span class="badge bg-secondary-subtle text-secondary small mt-2">
                      Weight: {{ criterion.weight }} • Max Score: {{ criterion.maxScore }}
                    </span>
                  </div>

                  <!-- Dynamic Input Controls based on QuestionType -->
                  <div class="col-md-5" [formGroupName]="'criterion_' + criterion.id">
                    <!-- Rating (1-5 range/slider or buttons) -->
                    <div *ngIf="criterion.questionType === 'Rating'">
                      <label class="form-label d-flex justify-content-between">
                        <span>Select Score:</span>
                        <span class="fw-bold text-primary">{{ evalForm.get('criterion_' + criterion.id + '.score')?.value ?? '—' }} / {{ criterion.maxScore }}</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        [max]="criterion.maxScore"
                        step="1"
                        formControlName="score"
                        class="form-range"
                      />
                      <div class="d-flex justify-content-between text-secondary small px-1">
                        <span>1 (Poor)</span>
                        <span>{{ criterion.maxScore }} (Excellent)</span>
                      </div>
                    </div>

                    <!-- Yes / No Question -->
                    <div *ngIf="criterion.questionType === 'YesNo'">
                      <label class="form-label d-block">Response:</label>
                      <div class="btn-group w-100" role="group">
                        <input
                          type="radio"
                          class="btn-check"
                          [id]="'yes_' + criterion.id"
                          value="Yes"
                          formControlName="selectedOption"
                          (change)="onYesNoChange(criterion.id, 'Yes', criterion.maxScore)"
                        />
                        <label class="btn btn-outline-success" [attr.for]="'yes_' + criterion.id">Yes (Score: {{ criterion.maxScore }})</label>

                        <input
                          type="radio"
                          class="btn-check"
                          [id]="'no_' + criterion.id"
                          value="No"
                          formControlName="selectedOption"
                          (change)="onYesNoChange(criterion.id, 'No', 0)"
                        />
                        <label class="btn btn-outline-danger" [attr.for]="'no_' + criterion.id">No (Score: 0)</label>
                      </div>
                    </div>

                    <!-- Text Area Question -->
                    <div *ngIf="criterion.questionType === 'Text'">
                      <label class="form-label">Response Text:</label>
                      <textarea
                        formControlName="textAnswer"
                        rows="3"
                        class="form-control form-control-dark"
                        placeholder="Write your feedback..."
                      ></textarea>
                    </div>

                    <!-- Optional comment for any question type -->
                    <div class="mt-3" *ngIf="criterion.questionType !== 'Text'">
                      <input
                        type="text"
                        formControlName="comment"
                        class="form-control form-control-dark form-control-sm"
                        placeholder="Add optional comment..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Submit Buttons -->
          <div class="d-flex justify-content-end gap-3 mt-4">
            <button type="button" class="btn btn-outline-secondary btn-lg" routerLink="/my-evaluations">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary btn-lg" [disabled]="submitting()">
              <span class="spinner-border spinner-border-sm me-2" *ngIf="submitting()"></span>
              Submit Evaluation
            </button>
          </div>
        </form>

        <!-- Read-only Display of Responses for Completed Evaluations -->
        <div *ngIf="isCompleted() && responses().length > 0">
          <div class="card-dark p-4 mb-4" *ngFor="let section of assignment()!.template.sections; let sIdx = index">
            <h4 class="section-title mb-3 text-primary">
              Section {{ sIdx + 1 }}: {{ section.title }}
            </h4>
            <div class="criteria-container">
              <div class="criterion-item p-3 mb-3 border-bottom-custom" *ngFor="let criterion of section.criteria">
                <div class="row">
                  <div class="col-md-7">
                    <h5 class="criterion-title mb-1 text-light">{{ criterion.title }}</h5>
                    <p class="text-secondary small mb-0" *ngIf="criterion.description">{{ criterion.description }}</p>
                  </div>
                  <div class="col-md-5 mt-2 mt-md-0">
                    <div class="p-3 bg-dark-subtle rounded border border-secondary">
                      <!-- Render response data -->
                      <ng-container *ngIf="getResponseForCriterion(criterion.id) as r">
                        <div *ngIf="criterion.questionType === 'Rating'">
                          <div class="d-flex justify-content-between mb-1">
                            <span class="text-secondary small">Score:</span>
                            <span class="fw-bold text-info">{{ r.score }} / {{ criterion.maxScore }}</span>
                          </div>
                          <div class="progress" style="height: 6px;">
                            <div
                              class="progress-bar bg-info"
                              role="progressbar"
                              [style.width.%]="((r.score ?? 0) / criterion.maxScore) * 100">
                            </div>
                          </div>
                        </div>

                        <div *ngIf="criterion.questionType === 'YesNo'">
                          <span class="text-secondary small">Answer:</span>
                          <span class="fw-bold ms-2" [class.text-success]="r.selectedOption === 'Yes'" [class.text-danger]="r.selectedOption === 'No'">
                            {{ r.selectedOption }} (Score: {{ r.score }})
                          </span>
                        </div>

                        <div *ngIf="criterion.questionType === 'Text'">
                          <span class="text-secondary small d-block mb-1">Feedback:</span>
                          <p class="mb-0 text-light small italic">"{{ r.textAnswer ?? 'No comment provided' }}"</p>
                        </div>

                        <div class="mt-2 pt-2 border-top border-secondary text-secondary small" *ngIf="r.comment">
                          <strong>Note:</strong> {{ r.comment }}
                        </div>
                      </ng-container>
                      <div *ngIf="!getResponseForCriterion(criterion.id)" class="text-secondary italic small">
                        No response recorded
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .section-title { font-size: 1.15rem; font-weight: 700; }
    .criterion-title { font-size: 0.95rem; font-weight: 600; }
    .border-bottom-custom { border-bottom: 1px solid var(--border-color); }
    .border-bottom-custom:last-child { border-bottom: none; }
    .btn-group .btn { padding-top: 8px; padding-bottom: 8px; font-weight: 600; }
    .border-success { border-color: var(--success) !important; }
    .italic { font-style: italic; }
    .bg-dark-subtle { background: rgba(15, 23, 42, 0.3); }
    .progress { background: #334155; }
  `]
})
export class EvaluationFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);
  private assignmentService = inject(AssignmentService);
  private evaluationService = inject(EvaluationService);

  assignmentId = 0;
  assignment = signal<AssignmentDetail | null>(null);
  result = signal<EvaluationResult | null>(null);
  review = signal<any | null>(null);
  responses = signal<EvaluationResponseDto[]>([]);

  loading = signal(true);
  submitting = signal(false);
  evalForm: FormGroup = this.fb.group({});

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.assignmentId = +params['id'];
      if (this.assignmentId) {
        this.loadAssignmentDetails();
      }
    });
  }

  loadAssignmentDetails(): void {
    this.loading.set(true);
    this.assignmentService.getById(this.assignmentId).subscribe({
      next: (data) => {
        this.assignment.set(data);
        if (this.isCompleted()) {
          this.loadResultAndResponses();
        } else {
          this.buildForm();
          this.loading.set(false);
        }
      },
      error: () => {
        this.toastr.error('Could not load evaluation details.');
        this.router.navigate(['/my-evaluations']);
        this.loading.set(false);
      }
    });
  }

  isCompleted(): boolean {
    const status = this.assignment()?.status;
    return status === 'Submitted' || status === 'Reviewed' || status === 'Approved' || status === 'Rejected';
  }

  loadResultAndResponses(): void {
    // Parallel loads
    this.evaluationService.getResult(this.assignmentId).subscribe({
      next: (res) => this.result.set(res),
      error: () => {}
    });

    this.evaluationService.getResponses(this.assignmentId).subscribe({
      next: (res) => this.responses.set(res),
      error: () => {}
    });

    this.evaluationService.getReview(this.assignmentId).subscribe({
      next: (res) => this.review.set(res),
      error: () => {} // May not have been reviewed yet
    });

    this.loading.set(false);
  }

  getResponseForCriterion(criterionId: number): EvaluationResponseDto | undefined {
    return this.responses().find(r => r.criterionId === criterionId);
  }

  buildForm(): void {
    const group: { [key: string]: FormGroup } = {};

    this.assignment()!.template.sections.forEach((section: any) => {
      section.criteria.forEach((criterion: any) => {
        const criterionGroup = this.fb.group({
          criterionId: [criterion.id],
          score: [criterion.questionType === 'Rating' ? 3 : null, criterion.isRequired && criterion.questionType !== 'Text' ? [Validators.required] : []],
          textAnswer: ['', criterion.isRequired && criterion.questionType === 'Text' ? [Validators.required] : []],
          selectedOption: ['', criterion.isRequired && criterion.questionType === 'YesNo' ? [Validators.required] : []],
          comment: ['']
        });
        group['criterion_' + criterion.id] = criterionGroup;
      });
    });

    this.evalForm = this.fb.group(group);
  }

  onYesNoChange(criterionId: number, option: string, score: number): void {
    const group = this.evalForm.get('criterion_' + criterionId);
    if (group) {
      group.patchValue({
        selectedOption: option,
        score: score
      });
    }
  }

  onSubmit(): void {
    if (this.evalForm.invalid) {
      this.toastr.warning('Please answer all required questions.');
      this.evalForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    // Format DTO
    const responses: any[] = [];
    Object.keys(this.evalForm.controls).forEach(key => {
      const val = this.evalForm.get(key)!.value;
      responses.push({
        criterionId: val.criterionId,
        score: val.score !== null ? +val.score : null,
        textAnswer: val.textAnswer || null,
        selectedOption: val.selectedOption || null,
        comment: val.comment || null
      });
    });

    const dto = { responses };

    this.evaluationService.submitEvaluation(this.assignmentId, dto).subscribe({
      next: (res: any) => {
        this.submitting.set(false);
        this.toastr.success('Evaluation submitted successfully!');
        this.loadAssignmentDetails(); // Refresh to show completed card
      },
      error: (err) => {
        this.submitting.set(false);
      }
    });
  }
}
