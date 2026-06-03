import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { UserListComponent } from './features/users/user-list/user-list.component';
import { DepartmentListComponent } from './features/departments/department-list/department-list.component';
import { TemplateListComponent } from './features/templates/template-list/template-list.component';
import { TemplateFormComponent } from './features/templates/template-form/template-form.component';
import { AssignmentListComponent } from './features/assignments/assignment-list/assignment-list.component';
import { AssignmentFormComponent } from './features/assignments/assignment-form/assignment-form.component';
import { PendingListComponent } from './features/evaluations/pending-list/pending-list.component';
import { EvaluationFormComponent } from './features/evaluations/evaluation-form/evaluation-form.component';
import { SubmittedListComponent } from './features/evaluations/submitted-list/submitted-list.component';
import { ReportsPageComponent } from './features/reports/reports-page/reports-page.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      {
        path: 'users',
        component: UserListComponent,
        canActivate: [roleGuard],
        data: { roles: ['Admin'] }
      },
      {
        path: 'departments',
        component: DepartmentListComponent,
        canActivate: [roleGuard],
        data: { roles: ['Admin'] }
      },
      {
        path: 'templates',
        canActivate: [roleGuard],
        data: { roles: ['Admin'] },
        children: [
          { path: '', component: TemplateListComponent },
          { path: 'new', component: TemplateFormComponent },
          { path: 'edit/:id', component: TemplateFormComponent }
        ]
      },
      {
        path: 'assignments',
        canActivate: [roleGuard],
        data: { roles: ['Admin'] },
        children: [
          { path: '', component: AssignmentListComponent },
          { path: 'new', component: AssignmentFormComponent },
          { path: 'edit/:id', component: AssignmentFormComponent }
        ]
      },
      {
        path: 'my-evaluations',
        component: PendingListComponent,
        canActivate: [roleGuard],
        data: { roles: ['Evaluator'] }
      },
      {
        path: 'evaluations/:id',
        component: EvaluationFormComponent,
        canActivate: [roleGuard],
        data: { roles: ['Evaluator'] }
      },
      {
        path: 'review-evaluations',
        component: SubmittedListComponent,
        canActivate: [roleGuard],
        data: { roles: ['Reviewer'] }
      },
      {
        path: 'reports',
        component: ReportsPageComponent,
        canActivate: [roleGuard],
        data: { roles: ['Admin'] }
      }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
