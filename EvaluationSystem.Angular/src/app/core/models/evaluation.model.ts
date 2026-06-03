export interface ResponseItem {
  criterionId: number;
  score?: number;
  textAnswer?: string;
  selectedOption?: string;
  comment?: string;
}

export interface SubmitEvaluationDto {
  responses: ResponseItem[];
}

export interface EvaluationResponseDto {
  criterionId: number;
  criterionTitle: string;
  questionType: string;
  score?: number;
  textAnswer?: string;
  selectedOption?: string;
  comment?: string;
}

export interface EvaluationResult {
  assignmentId: number;
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  grade: string;
  evaluateeName: string;
  templateName: string;
}

export interface ReviewDto {
  id: number;
  assignmentId: number;
  reviewerName: string;
  status: string;
  reviewComment?: string;
  reviewedAt: string;
}

export interface CreateReviewDto {
  status: string;
  reviewComment?: string;
}
