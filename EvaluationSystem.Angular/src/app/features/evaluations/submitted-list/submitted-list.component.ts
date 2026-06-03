import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AssignmentService } from '../../../core/services/assignment.service';
import { EvaluationService } from '../../../core/services/evaluation.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { AssignmentList } from '../../../core/models/assignment.model';
import { EvaluationResult, EvaluationResponseDto } from '../../../core/models/evaluation.model';

@Component({
  selector: 'app-submitted-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <div class="fade-in mb-5">
      <app-page-header title="Review Evaluations" subtitle="Approve or Reject submitted employee evaluations"></app-page-header>

      <div class="row g-4">
        <!-- List of Submitted Evaluations -->
        <div [class]="selectedAssignment() ? 'col-lg-5' : 'col-lg-12'">
          <div class="card-dark p-4 h-100">
            <h5 class="mb-4 text-light">Submitted Evaluations</h5>
            
            <div *ngIf="loadingList()" class="text-center py-4">
              <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
            </div>

            <div class="list-group list-group-flush bg-transparent" *ngIf="!loadingList() && assignments().length > 0; else emptyState">
              <button
                type="button"
                class="list-group-item list-group-item-action bg-transparent border-color-custom text-light py-3 px-2 d-flex flex-column align-items-stretch"
                *ngFor="let a of assignments()"
                [class.active-item]="selectedAssignment()?.id === a.id"
                (click)="selectAssignment(a)">
                <div class="d-flex w-100 justify-content-between align-items-center mb-2">
                  <h6 class="mb-0 text-primary-light font-weight-bold">{{ a.templateName }}</h6>
                  <span class="text-secondary small">{{ a.dueDate | date:'mediumDate' }}</span>
                </div>
                <div class="d-flex justify-content-between align-items-center">
                  <div class="small text-secondary">
                    Evaluator: <strong class="text-light">{{ a.evaluatorName }}</strong><br/>
                    Evaluatee: <strong class="text-light">{{ a.evaluateeName }}</strong>
                  </div>
                  <app-status-badge [status]="a.status"></app-status-badge>
                </div>
              </button>
            </div>

            <ng-template #emptyState>
              <div *ngIf="!loadingList()" class="text-center py-5 text-secondary">
                <svg width="40" height="40" fill="currentColor" class="mb-2" viewBox="0 0 16 16">
                  <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z"/>
                  <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>
                </svg>
                <p class="mb-0 small">No evaluations waiting for review.</p>
              </div>
            </ng-template>
          </div>
        </div>

        <!-- Selected Evaluation Details + Review Panel -->
        <div class="col-lg-7 animate__animated animate__fadeIn" *ngIf="selectedAssignment()">
          <div class="card-dark p-4">
            <div class="d-flex justify-content-between align-items-start mb-4 border-bottom pb-3 border-secondary">
              <div>
                <h5 class="mb-1 text-light">{{ selectedAssignment()!.templateName }}</h5>
                <p class="text-secondary small mb-0">
                  Evaluatee: <span class="text-primary">{{ selectedAssignment()!.evaluateeName }}</span> • 
                  Evaluator: <span class="text-primary">{{ selectedAssignment()!.evaluatorName }}</span>
                </p>
              </div>
              <button type="button" class="btn-close" (click)="closeDetails()" aria-label="Close"></button>
            </div>

            <!-- Loader for details -->
            <div *ngIf="loadingDetails()" class="text-center py-5">
              <div class="spinner-border text-primary" role="status"></div>
            </div>

            <div *ngIf="!loadingDetails()">
              <!-- Score Stats -->
              <div class="row g-3 mb-4" *ngIf="result()">
                <div class="col-sm-4">
                  <div class="p-3 rounded bg-dark-custom text-center">
                    <span class="text-secondary small">Total Score</span>
                    <h4 class="mb-0 text-light font-weight-bold">{{ result()!.totalScore }} / {{ result()!.maxPossibleScore }}</h4>
                  </div>
                </div>
                <div class="col-sm-4">
                  <div class="p-3 rounded bg-dark-custom text-center">
                    <span class="text-secondary small">Percentage</span>
                    <h4 class="mb-0 text-primary font-weight-bold">{{ result()!.percentage }}%</h4>
                  </div>
                </div>
                <div class="col-sm-4">
                  <div class="p-3 rounded bg-dark-custom text-center">
                    <span class="text-secondary small">Overall Grade</span>
                    <h4 class="mb-0"><span class="badge badge-reviewed py-2 px-3">{{ result()!.grade }}</span></h4>
                  </div>
                </div>
              </div>

              <!-- Question Responses -->
              <h6 class="text-secondary small text-uppercase mb-3">Evaluation Responses</h6>
              <div class="response-list mb-4">
                <div class="response-item p-3 mb-3 bg-dark-custom rounded border border-secondary" *ngFor="let r of responses()">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <h6 class="text-light mb-0 font-weight-bold">{{ r.criterionTitle }}</h6>
                    <span class="badge bg-secondary text-secondary-light small">{{ r.questionType }}</span>
                  </div>

                  <!-- Response Content -->
                  <div class="mt-2 text-light">
                    <div *ngIf="r.questionType === 'Rating'">
                      <div class="d-flex justify-content-between align-items-center">
                        <span class="small text-secondary">Score given:</span>
                        <strong class="text-info">{{ r.score }}</strong>
                      </div>
                    </div>
                    <div *ngIf="r.questionType === 'YesNo'">
                      <span class="small text-secondary">Selected:</span>
                      <strong class="ms-2" [class.text-success]="r.selectedOption === 'Yes'" [class.text-danger]="r.selectedOption === 'No'">
                        {{ r.selectedOption }}
                      </strong>
                    </div>
                    <div *ngIf="r.questionType === 'Text'">
                      <span class="small text-secondary d-block">Feedback:</span>
                      <p class="mb-0 text-light small italic mt-1 bg-dark p-2 rounded border border-secondary-light">
                        "{{ r.textAnswer }}"
                      </p>
                    </div>
                    <!-- Option comment -->
                    <div class="mt-2 pt-2 border-top border-secondary text-secondary small" *ngIf="r.comment">
                      <strong>Comment:</strong> {{ r.comment }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Review Action Form -->
              <div class="review-action-panel p-4 bg-dark-custom rounded border border-secondary animate__animated animate__fadeInUp">
                <h5 class="mb-3 text-light">Submit Review Decision</h5>
                <form [formGroup]="reviewForm" (ngSubmit)="submitReview()">
                  <div class="mb-3">
                    <label class="form-label d-block text-secondary">Review Decision</label>
                    <div class="btn-group w-100" role="group">
                      <input
                        type="radio"
                        class="btn-check"
                        id="approve"
                        value="Approved"
                        formControlName="status"
                      />
                      <label class="btn btn-outline-success py-2 font-weight-bold" for="approve">
                        Approve Evaluation
                      </label>

                      <input
                        type="radio"
                        class="btn-check"
                        id="reject"
                        value="Rejected"
                        formControlName="status"
                      />
                      <label class="btn btn-outline-danger py-2 font-weight-bold" for="reject">
                        Reject / Needs Changes
                      </label>
                    </div>
                  </div>

                  <div class="mb-3">
                    <label class="form-label text-secondary">Review Comments / Reason</label>
                    <textarea
                      formControlName="reviewComment"
                      rows="3"
                      class="form-control form-control-dark"
                      placeholder="Add review feedback for the evaluator..."
                      [class.is-invalid]="reviewForm.get('reviewComment')?.invalid && reviewForm.get('reviewComment')?.touched"
                    ></textarea>
                    <div class="invalid-feedback" *ngIf="reviewForm.get('reviewComment')?.errors?.['required']">
                      Comment is required when rejecting or giving feedback.
                    </div>
                  </div>

                  <button
                    type="submit"
                    class="btn w-100 btn-primary py-2 font-weight-bold mt-2"
                    [disabled]="submittingReview()">
                    <span class="spinner-border spinner-border-sm me-2" *ngIf="submittingReview()"></span>
                    Submit Review Decision
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .border-color-custom { border-color: var(--border-color) !important; }
    .list-group-item-action:hover { background: rgba(99, 102, 241, 0.05) !important; }
    .active-item {
      background: rgba(99, 102, 241, 0.1) !important;
      border-left: 3px solid var(--primary) !important;
    }
    .text-primary-light { color: #a5b4fc; }
    .bg-dark-custom { background: rgba(15, 23, 42, 0.4); }
    .font-weight-bold { font-weight: 600; }
    .italic { font-style: italic; }
    .border-secondary-light { border-color: rgba(51, 65, 85, 0.5) !important; }
  `]
})
export class SubmittedListComponent implements OnInit {
  private assignmentService = inject(AssignmentService);
  private evaluationService = inject(EvaluationService);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);

  assignments = signal<AssignmentList[]>([]);
  selectedAssignment = signal<AssignmentList | null>(null);
  responses = signal<EvaluationResponseDto[]>([]);
  result = signal<EvaluationResult | null>(null);

  loadingList = signal(true);
  loadingDetails = signal(false);
  submittingReview = signal(false);

  reviewForm: FormGroup = this.fb.group({
    status: ['Approved', [Validators.required]],
    reviewComment: ['', [Validators.maxLength(500)]]
  });

  ngOnInit(): void {
    this.loadSubmittedEvaluations();

    // Conditionally require comments on rejection
    this.reviewForm.get('status')?.valueChanges.subscribe(status => {
      const commentControl = this.reviewForm.get('reviewComment');
      if (status === 'Rejected') {
        commentControl?.setValidators([Validators.required, Validators.maxLength(500)]);
      } else {
        commentControl?.setValidators([Validators.maxLength(500)]);
      }
      commentControl?.updateValueAndValidity();
    });
  }

  loadSubmittedEvaluations(): void {
    this.loadingList.set(true);
    this.assignmentService.getSubmitted().subscribe({
      next: (data) => {
        this.assignments.set(data);
        this.loadingList.set(false);
      },
      error: () => {
        this.toastr.error('Failed to load submitted evaluations.');
        this.loadingList.set(false);
      }
    });
  }

  selectAssignment(assignment: AssignmentList): void {
    this.selectedAssignment.set(assignment);
    this.loadingDetails.set(true);
    this.responses.set([]);
    this.result.set(null);

    // Parallel fetching
    this.evaluationService.getResponses(assignment.id).subscribe({
      next: (res) => {
        this.responses.set(res);
        if (this.result()) {
          this.loadingDetails.set(false);
        }
      },
      error: () => {
        this.toastr.error('Failed to load evaluation responses.');
        this.loadingDetails.set(false);
      }
    });

    this.evaluationService.getResult(assignment.id).subscribe({
      next: (res) => {
        this.result.set(res);
        if (this.responses().length > 0) {
          this.loadingDetails.set(false);
        }
      },
      error: () => {
        this.toastr.error('Failed to load evaluation result.');
        this.loadingDetails.set(false);
      }
    });
  }

  closeDetails(): void {
    this.selectedAssignment.set(null);
  }

  submitReview(): void {
    if (this.reviewForm.invalid) {
      this.toastr.warning('Please fill out all required fields.');
      this.reviewForm.markAllAsTouched();
      return;
    }

    const assignment = this.selectedAssignment();
    if (!assignment) return;

    this.submittingReview.set(true);
    const dto = this.reviewForm.value;

    this.evaluationService.createReview(assignment.id, dto).subscribe({
      next: (res) => {
        this.submittingReview.set(false);
        this.toastr.success(`Evaluation ${dto.status.toLowerCase()} successfully!`);
        this.selectedAssignment.set(null);
        this.reviewForm.reset({ status: 'Approved', reviewComment: '' });
        this.loadSubmittedEvaluations(); // Refresh list
      },
      error: () => {
        this.submittingReview.set(false);
      }
    });
  }
}
