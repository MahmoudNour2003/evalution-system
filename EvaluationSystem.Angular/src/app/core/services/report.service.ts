import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { DashboardStats, DepartmentScore, MonthlyTrend } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly baseUrl = `${environment.apiUrl}/reports`;

  constructor(private http: HttpClient) {}

  getDashboard() {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard`);
  }

  getByDepartment() {
    return this.http.get<DepartmentScore[]>(`${this.baseUrl}/by-department`);
  }

  getMonthlyTrends() {
    return this.http.get<MonthlyTrend[]>(`${this.baseUrl}/monthly-trends`);
  }

  getCompletionRate() {
    return this.http.get<any>(`${this.baseUrl}/completion-rate`);
  }
}
