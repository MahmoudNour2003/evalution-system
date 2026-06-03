export interface DashboardStats {
  totalUsers: number;
  totalTemplates: number;
  pendingCount: number;
  submittedCount: number;
  reviewedCount: number;
  completedCount: number;
  averageScore: number;
}

export interface DepartmentScore {
  departmentName: string;
  averageScore: number;
  evaluationCount: number;
}

export interface MonthlyTrend {
  month: string;
  count: number;
}
