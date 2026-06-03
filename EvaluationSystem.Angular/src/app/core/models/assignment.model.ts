export interface AssignmentList {
  id: number;
  templateName: string;
  evaluatorName: string;
  evaluateeName: string;
  status: string;
  dueDate: string;
  createdAt: string;
}

export interface AssignmentDetail extends AssignmentList {
  template: any;
}

export interface CreateAssignmentDto {
  templateId: number;
  evaluatorId: number;
  evaluateeId: number;
  dueDate: string;
}
