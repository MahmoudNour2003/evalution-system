import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ReportService } from '../../core/services/report.service';
import { AssignmentService } from '../../core/services/assignment.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { DashboardStats, DepartmentScore } from '../../core/models/report.model';
import { AssignmentList } from '../../core/models/assignment.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <div class="fade-in">
      <app-page-header title="Dashboard" subtitle="Overview of your evaluation system"></app-page-header>

      <!-- Stat Cards -->
      <div class="row g-4 mb-4" *ngIf="stats()">
        <div class="col-6 col-lg-3">
          <div class="card-dark p-4">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <div class="stat-icon bg-info-subtle">
                <svg width="22" height="22" fill="#3b82f6" viewBox="0 0 16 16">
                  <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 100-6 3 3 0 000 6z"/>
                  <path fill-rule="evenodd" d="M5.216 14A2.238 2.238 0 015 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 005 9c-4 0-5 3-5 4s1 1 1 1h4.216z"/>
                  <path d="M4.5 8a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"/>
                </svg>
              </div>
            </div>
            <div class="stat-value">{{ stats()!.totalUsers }}</div>
            <div class="stat-label">Total Users</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card-dark p-4">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <div class="stat-icon bg-purple-subtle">
                <svg width="22" height="22" fill="#8b5cf6" viewBox="0 0 16 16">
                  <path d="M5 10.5a.5.5 0 01.5-.5h2a.5.5 0 010 1h-2a.5.5 0 01-.5-.5zm0-2a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5zm0-2a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5zm0-2a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5z"/>
                  <path d="M3 0h10a2 2 0 012 2v12a2 2 0 01-2 2H3a2 2 0 01-2-2V2a2 2 0 012-2zm0 1a1 1 0 00-1 1v12a1 1 0 001 1h10a1 1 0 001-1V2a1 1 0 00-1-1H3z"/>
                </svg>
              </div>
            </div>
            <div class="stat-value">{{ stats()!.totalTemplates }}</div>
            <div class="stat-label">Templates</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card-dark p-4">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <div class="stat-icon bg-warning-subtle">
                <svg width="22" height="22" fill="#f59e0b" viewBox="0 0 16 16">
                  <path d="M8 16A8 8 0 108 0a8 8 0 000 16zm.93-9.412l-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 110-2 1 1 0 010 2z"/>
                </svg>
              </div>
            </div>
            <div class="stat-value">{{ stats()!.pendingCount }}</div>
            <div class="stat-label">Pending</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card-dark p-4">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <div class="stat-icon bg-success-subtle">
                <svg width="22" height="22" fill="#10b981" viewBox="0 0 16 16">
                  <path d="M10.97 4.97a.75.75 0 011.07 1.05l-3.99 4.99a.75.75 0 01-1.08.02L4.324 8.384a.75.75 0 111.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 01.02-.022z"/>
                  <path d="M8 15A7 7 0 118 1a7 7 0 010 14zm0 1A8 8 0 108 0a8 8 0 000 16z"/>
                </svg>
              </div>
            </div>
            <div class="stat-value">{{ stats()!.reviewedCount }}</div>
            <div class="stat-label">Completed</div>
          </div>
        </div>
      </div>

      <!-- Charts + Avg Score Row -->
      <div class="row g-4 mb-4">
        <!-- Avg Score Card -->
        <div class="col-md-4">
          <div class="card-dark p-4 h-100 d-flex flex-column align-items-center justify-content-center text-center">
            <div class="score-circle mb-3" [style.background]="getScoreGradient()">
              <span class="score-value">{{ stats()?.averageScore?.toFixed(1) ?? '—' }}</span>
              <span class="score-pct">%</span>
            </div>
            <h5 class="mb-1">Average Score</h5>
            <p class="text-secondary small">Across all evaluations</p>
            <div class="mt-3">
              <span class="badge badge-reviewed px-3 py-2">
                {{ getGrade(stats()?.averageScore) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Dept Bar Chart -->
        <div class="col-md-8">
          <div class="card-dark p-4 h-100">
            <h6 class="mb-3 text-secondary small text-uppercase letter-spacing-wide">Avg Score by Department</h6>
            <apx-chart
              *ngIf="deptChartOptions"
              [series]="deptChartOptions.series!"
              [chart]="deptChartOptions.chart!"
              [plotOptions]="deptChartOptions.plotOptions!"
              [dataLabels]="deptChartOptions.dataLabels!"
              [xaxis]="deptChartOptions.xaxis!"
              [yaxis]="deptChartOptions.yaxis!"
              [colors]="deptChartOptions.colors!"
              [grid]="deptChartOptions.grid!"
              [tooltip]="deptChartOptions.tooltip!"
            ></apx-chart>
            <div *ngIf="!deptChartOptions" class="text-center py-4 text-secondary">
              No department data available
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Assignments -->
      <div class="card-dark p-4">
        <h6 class="mb-4 text-secondary small text-uppercase letter-spacing-wide">Recent Assignments</h6>
        <div class="table-responsive" *ngIf="recentAssignments().length > 0; else emptyAssignments">
          <table class="table table-dark-custom">
            <thead>
              <tr>
                <th>Template</th>
                <th>Evaluator</th>
                <th>Evaluatee</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let a of recentAssignments()">
                <td>{{ a.templateName }}</td>
                <td>{{ a.evaluatorName }}</td>
                <td>{{ a.evaluateeName }}</td>
                <td>{{ a.dueDate | date:'mediumDate' }}</td>
                <td><app-status-badge [status]="a.status"></app-status-badge></td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #emptyAssignments>
          <div class="text-center py-4 text-secondary">
            <svg width="40" height="40" fill="currentColor" class="mb-2" viewBox="0 0 16 16">
              <path d="M2 2a2 2 0 012-2h8a2 2 0 012 2v13.5a.5.5 0 01-.777.416L8 13.101l-5.223 2.815A.5.5 0 012 15.5V2z"/>
            </svg>
            <p class="mb-0">No recent assignments</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .bg-info-subtle { background: rgba(59,130,246,0.1); }
    .bg-purple-subtle { background: rgba(139,92,246,0.1); }
    .bg-warning-subtle { background: rgba(245,158,11,0.1); }
    .bg-success-subtle { background: rgba(16,185,129,0.1); }
    .stat-value {
      font-size: 2rem;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1;
    }
    .stat-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
      margin-top: 4px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .score-circle {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .score-value {
      font-size: 2rem;
      font-weight: 800;
      color: white;
    }
    .score-pct {
      font-size: 1rem;
      color: rgba(255,255,255,0.7);
      align-self: flex-start;
      margin-top: 8px;
    }
    .letter-spacing-wide { letter-spacing: 0.05em; }
  `]
})
export class DashboardComponent implements OnInit {
  private reportService = inject(ReportService);
  private assignmentService = inject(AssignmentService);

  stats = signal<DashboardStats | null>(null);
  recentAssignments = signal<AssignmentList[]>([]);
  deptChartOptions: any = null;

  ngOnInit(): void {
    this.loadDashboard();
    this.loadRecentAssignments();
    this.loadDeptData();
  }

  private loadDashboard(): void {
    this.reportService.getDashboard().subscribe({
      next: (data) => this.stats.set(data),
      error: () => this.stats.set({
        totalUsers: 0, totalTemplates: 0, pendingCount: 0,
        submittedCount: 0, reviewedCount: 0, completedCount: 0, averageScore: 0
      })
    });
  }

  private loadRecentAssignments(): void {
    this.assignmentService.getAll().subscribe({
      next: (data) => this.recentAssignments.set(data.slice(0, 5)),
      error: () => this.recentAssignments.set([])
    });
  }

  private loadDeptData(): void {
    this.reportService.getByDepartment().subscribe({
      next: (data: DepartmentScore[]) => {
        if (data.length === 0) return;
        this.deptChartOptions = {
          series: [{ name: 'Avg Score', data: data.map(d => d.averageScore) }],
          chart: {
            type: 'bar',
            height: 220,
            background: 'transparent',
            toolbar: { show: false },
            foreColor: '#94a3b8',
          },
          plotOptions: {
            bar: { horizontal: true, borderRadius: 6, barHeight: '60%' }
          },
          dataLabels: { enabled: true, formatter: (val: number) => `${val.toFixed(1)}%` },
          xaxis: {
            categories: data.map(d => d.departmentName),
            max: 100,
            labels: { style: { colors: '#94a3b8', fontSize: '12px' } }
          },
          yaxis: { labels: { style: { colors: '#94a3b8', fontSize: '12px' } } },
          colors: ['#6366f1'],
          grid: { borderColor: '#334155' },
          tooltip: { theme: 'dark' }
        };
      },
      error: () => {}
    });
  }

  getScoreGradient(): string {
    const score = this.stats()?.averageScore ?? 0;
    if (score >= 80) return 'linear-gradient(135deg, #10b981, #059669)';
    if (score >= 60) return 'linear-gradient(135deg, #6366f1, #8b5cf6)';
    if (score >= 40) return 'linear-gradient(135deg, #f59e0b, #d97706)';
    return 'linear-gradient(135deg, #ef4444, #dc2626)';
  }

  getGrade(score?: number): string {
    if (!score) return 'N/A';
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Very Good';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Satisfactory';
    return 'Needs Improvement';
  }
}
