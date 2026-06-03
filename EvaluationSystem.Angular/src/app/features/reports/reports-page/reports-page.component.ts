import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ReportService } from '../../../core/services/report.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DashboardStats, DepartmentScore, MonthlyTrend } from '../../../core/models/report.model';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, PageHeaderComponent],
  template: `
    <div class="fade-in mb-5">
      <app-page-header title="Analytics & Reports" subtitle="Detailed performance and completion rate insights"></app-page-header>

      <div *ngIf="loading()" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="text-secondary mt-3">Loading analytics data...</p>
      </div>

      <div *ngIf="!loading()">
        <!-- Summary Row -->
        <div class="row g-4 mb-4" *ngIf="stats()">
          <div class="col-6 col-md-3">
            <div class="card-dark p-3 text-center">
              <span class="text-secondary small uppercase">Total Evaluations</span>
              <h3 class="mb-0 text-light mt-1 font-weight-bold">
                {{ stats()!.pendingCount + stats()!.submittedCount + stats()!.reviewedCount }}
              </h3>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card-dark p-3 text-center">
              <span class="text-secondary small uppercase">Average Score</span>
              <h3 class="mb-0 text-primary mt-1 font-weight-bold">{{ stats()!.averageScore }}%</h3>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card-dark p-3 text-center">
              <span class="text-secondary small uppercase">Submitted (Pending Review)</span>
              <h3 class="mb-0 text-warning mt-1 font-weight-bold">{{ stats()!.submittedCount }}</h3>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card-dark p-3 text-center">
              <span class="text-secondary small uppercase">Completed (Reviewed)</span>
              <h3 class="mb-0 text-success mt-1 font-weight-bold">{{ stats()!.completedCount }}</h3>
            </div>
          </div>
        </div>

        <!-- Charts Grid -->
        <div class="row g-4">
          <!-- Department Scores (Bar) -->
          <div class="col-md-6">
            <div class="card-dark p-4 h-100">
              <h5 class="mb-4 text-light">Average Score by Department</h5>
              <div *ngIf="deptChartOptions">
                <apx-chart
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
              </div>
              <div *ngIf="!deptChartOptions" class="text-center py-5 text-secondary">
                No department score data available
              </div>
            </div>
          </div>

          <!-- Completion Rate (Donut) -->
          <div class="col-md-6">
            <div class="card-dark p-4 h-100">
              <h5 class="mb-4 text-light">Evaluation Status Distribution</h5>
              <div *ngIf="completionChartOptions" class="d-flex justify-content-center">
                <apx-chart
                  [series]="completionChartOptions.series!"
                  [chart]="completionChartOptions.chart!"
                  [labels]="completionChartOptions.labels!"
                  [colors]="completionChartOptions.colors!"
                  [legend]="completionChartOptions.legend!"
                  [responsive]="completionChartOptions.responsive!"
                  [tooltip]="completionChartOptions.tooltip!"
                  style="width: 100%; max-width: 400px;"
                ></apx-chart>
              </div>
              <div *ngIf="!completionChartOptions" class="text-center py-5 text-secondary">
                No completion status data available
              </div>
            </div>
          </div>

          <!-- Monthly Trends (Line) -->
          <div class="col-12">
            <div class="card-dark p-4">
              <h5 class="mb-4 text-light">Evaluation Assignment Trend (Last 6 Months)</h5>
              <div *ngIf="trendChartOptions">
                <apx-chart
                  [series]="trendChartOptions.series!"
                  [chart]="trendChartOptions.chart!"
                  [stroke]="trendChartOptions.stroke!"
                  [markers]="trendChartOptions.markers!"
                  [xaxis]="trendChartOptions.xaxis!"
                  [yaxis]="trendChartOptions.yaxis!"
                  [colors]="trendChartOptions.colors!"
                  [grid]="trendChartOptions.grid!"
                  [tooltip]="trendChartOptions.tooltip!"
                  [dataLabels]="trendChartOptions.dataLabels!"
                ></apx-chart>
              </div>
              <div *ngIf="!trendChartOptions" class="text-center py-5 text-secondary">
                No monthly trend data available
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .uppercase { text-transform: uppercase; letter-spacing: 0.05em; }
    .font-weight-bold { font-weight: 700; }
  `]
})
export class ReportsPageComponent implements OnInit {
  private reportService = inject(ReportService);

  loading = signal(true);
  stats = signal<DashboardStats | null>(null);

  deptChartOptions: any = null;
  completionChartOptions: any = null;
  trendChartOptions: any = null;

  ngOnInit(): void {
    this.loadAllData();
  }

  loadAllData(): void {
    this.loading.set(true);

    // Parallel calls
    this.reportService.getDashboard().subscribe({
      next: (data) => this.stats.set(data),
      error: () => {}
    });

    this.reportService.getByDepartment().subscribe({
      next: (data) => this.buildDeptChart(data),
      error: () => {}
    });

    this.reportService.getCompletionRate().subscribe({
      next: (data) => this.buildCompletionChart(data),
      error: () => {}
    });

    this.reportService.getMonthlyTrends().subscribe({
      next: (data) => this.buildTrendChart(data),
      error: () => {}
    });

    // Simple timeout representation to wait for values or complete loading state
    setTimeout(() => {
      this.loading.set(false);
    }, 800);
  }

  buildDeptChart(data: DepartmentScore[]): void {
    if (data.length === 0) return;
    this.deptChartOptions = {
      series: [
        {
          name: 'Average Score',
          data: data.map(d => d.averageScore)
        }
      ],
      chart: {
        type: 'bar',
        height: 300,
        background: 'transparent',
        toolbar: { show: false },
        foreColor: '#94a3b8'
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '45%',
          borderRadius: 6
        }
      },
      dataLabels: {
        enabled: true,
        formatter: (val: number) => `${val.toFixed(1)}%`
      },
      xaxis: {
        categories: data.map(d => d.departmentName),
        labels: { style: { colors: '#94a3b8', fontSize: '12px' } }
      },
      yaxis: {
        max: 100,
        labels: { style: { colors: '#94a3b8', fontSize: '12px' } }
      },
      colors: ['#6366f1'],
      grid: { borderColor: '#334155' },
      tooltip: { theme: 'dark' }
    };
  }

  buildCompletionChart(data: { pending: number; inProgress: number; submitted: number; reviewed: number }): void {
    const total = data.pending + data.inProgress + data.submitted + data.reviewed;
    if (total === 0) return;

    this.completionChartOptions = {
      series: [data.pending, data.inProgress, data.submitted, data.reviewed],
      labels: ['Pending', 'In Progress', 'Submitted', 'Reviewed'],
      chart: {
        type: 'donut',
        height: 300,
        background: 'transparent',
        foreColor: '#94a3b8'
      },
      colors: ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981'],
      legend: {
        position: 'bottom',
        labels: { colors: '#94a3b8' }
      },
      tooltip: { theme: 'dark' },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: { width: 200 },
            legend: { position: 'bottom' }
          }
        }
      ]
    };
  }

  buildTrendChart(data: MonthlyTrend[]): void {
    if (data.length === 0) return;

    this.trendChartOptions = {
      series: [
        {
          name: 'Assignments Created',
          data: data.map(d => d.count)
        }
      ],
      chart: {
        type: 'line',
        height: 320,
        background: 'transparent',
        toolbar: { show: false },
        foreColor: '#94a3b8'
      },
      stroke: {
        curve: 'smooth',
        width: 3
      },
      markers: {
        size: 5,
        hover: { size: 7 }
      },
      dataLabels: { enabled: true },
      xaxis: {
        categories: data.map(d => d.month),
        labels: { style: { colors: '#94a3b8', fontSize: '12px' } }
      },
      yaxis: {
        labels: { style: { colors: '#94a3b8', fontSize: '12px' } }
      },
      colors: ['#8b5cf6'],
      grid: { borderColor: '#334155' },
      tooltip: { theme: 'dark' }
    };
  }
}
