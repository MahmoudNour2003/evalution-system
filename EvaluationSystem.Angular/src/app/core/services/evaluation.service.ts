import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  SubmitEvaluationDto,
  EvaluationResponseDto,
  EvaluationResult,
  ReviewDto,
  CreateReviewDto
} from '../models/evaluation.model';

@Injectable({ providedIn: 'root' })
export class EvaluationService {
  private readonly baseUrl = `${environment.apiUrl}/evaluations`;
  private readonly assignmentsUrl = `${environment.apiUrl}/evaluation-assignments`;

  constructor(private http: HttpClient) {}

  submitEvaluation(assignmentId: number, dto: SubmitEvaluationDto) {
    return this.http.post(`${this.baseUrl}/${assignmentId}/submit`, dto);
  }

  getResponses(assignmentId: number) {
    return this.http.get<EvaluationResponseDto[]>(`${this.baseUrl}/${assignmentId}/responses`);
  }

  getResult(assignmentId: number) {
    return this.http.get<EvaluationResult>(`${this.baseUrl}/${assignmentId}/result`);
  }

  createReview(assignmentId: number, dto: CreateReviewDto) {
    return this.http.post<ReviewDto>(`${this.baseUrl}/${assignmentId}/review`, dto);
  }

  getReview(assignmentId: number) {
    return this.http.get<ReviewDto>(`${this.baseUrl}/${assignmentId}/review`);
  }
}
