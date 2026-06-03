import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, NavigationEnd, RouterModule } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="top-navbar d-flex align-items-center justify-content-between px-4">
      <div class="d-flex align-items-center gap-3">
        <span class="page-title">{{ pageTitle }}</span>
      </div>
      <div class="d-flex align-items-center gap-3">
        <div class="user-info d-flex align-items-center gap-2">
          <div class="avatar-sm">{{ getInitials() }}</div>
          <span class="user-name d-none d-md-block">{{ currentUser()?.fullName }}</span>
        </div>
        <button class="btn btn-logout" (click)="logout()">
          <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
            <path fill-rule="evenodd" d="M10 12.5a.5.5 0 01-.5.5h-8a.5.5 0 01-.5-.5v-9a.5.5 0 01.5-.5h8a.5.5 0 01.5.5v2a.5.5 0 001 0v-2A1.5 1.5 0 009.5 2h-8A1.5 1.5 0 000 3.5v9A1.5 1.5 0 001.5 14h8a1.5 1.5 0 001.5-1.5v-2a.5.5 0 00-1 0v2z"/>
            <path fill-rule="evenodd" d="M15.854 8.354a.5.5 0 000-.708l-3-3a.5.5 0 00-.708.708L14.293 7.5H5.5a.5.5 0 000 1h8.793l-2.147 2.146a.5.5 0 00.708.708l3-3z"/>
          </svg>
          <span class="ms-1 d-none d-md-block">Logout</span>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .top-navbar {
      height: 64px;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border-color);
      position: sticky;
      top: 0;
      z-index: 50;
    }
    .page-title {
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .avatar-sm {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 700;
      color: white;
    }
    .user-name {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }
    .btn-logout {
      display: flex;
      align-items: center;
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 0.8rem;
      font-weight: 500;
      transition: all 0.2s;
    }
    .btn-logout:hover {
      background: rgba(239, 68, 68, 0.2);
      color: #ef4444;
    }
  `]
})
export class NavbarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  currentUser = this.authService.currentUser;
  pageTitle = 'Dashboard';

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => {
        let route = this.activatedRoute;
        while (route.firstChild) route = route.firstChild;
        return route.snapshot.data['title'] ?? this.getTitleFromUrl();
      })
    ).subscribe(title => this.pageTitle = title);
  }

  private getTitleFromUrl(): string {
    const url = this.router.url;
    const map: Record<string, string> = {
      '/dashboard': 'Dashboard',
      '/users': 'Users',
      '/departments': 'Departments',
      '/templates': 'Templates',
      '/assignments': 'Assignments',
      '/my-evaluations': 'My Evaluations',
      '/review-evaluations': 'Review Evaluations',
      '/reports': 'Reports',
    };
    for (const key of Object.keys(map)) {
      if (url.startsWith(key)) return map[key];
    }
    return 'EvalSystem';
  }

  getInitials(): string {
    const name = this.currentUser()?.fullName ?? '';
    return name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2);
  }

  logout(): void {
    this.authService.logout();
  }
}
