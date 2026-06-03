import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { filter } from 'rxjs/operators';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  roles: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar">
      <!-- Logo -->
      <div class="logo">
        <div class="d-flex align-items-center gap-3">
          <div class="logo-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="url(#grad1)"/>
              <path d="M8 16l5 5 11-11" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <defs>
                <linearGradient id="grad1" x1="0" y1="0" x2="32" y2="32">
                  <stop offset="0%" stop-color="#6366f1"/>
                  <stop offset="100%" stop-color="#8b5cf6"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h4 class="mb-0">EvalSystem</h4>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="mt-3">
        <ul class="list-unstyled px-0 mb-0">
          <li *ngFor="let item of visibleNavItems()">
            <a
              [routerLink]="item.route"
              class="nav-link"
              [class.active]="isActive(item.route)"
              (click)="navigate(item.route)">
              <span class="icon" [innerHTML]="item.icon"></span>
              <span>{{ item.label }}</span>
            </a>
          </li>
        </ul>
      </nav>

      <!-- User Info -->
      <div class="sidebar-user mt-auto">
        <div class="d-flex align-items-center gap-3">
          <div class="avatar">
            {{ getInitials() }}
          </div>
          <div class="flex-grow-1 overflow-hidden">
            <div class="user-name text-truncate">{{ currentUser()?.fullName }}</div>
            <span class="role-chip">{{ currentUser()?.role }}</span>
          </div>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border-color);
      position: fixed;
      left: 0;
      top: 0;
      overflow-y: auto;
      z-index: 100;
      display: flex;
      flex-direction: column;
    }
    .logo {
      padding: 20px 24px;
      border-bottom: 1px solid var(--border-color);
    }
    .logo h4 {
      color: var(--primary);
      font-weight: 800;
      font-size: 1.3rem;
      margin: 0;
    }
    .nav-link {
      color: var(--text-secondary);
      padding: 10px 24px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-radius: 8px;
      margin: 2px 12px;
      transition: all 0.2s;
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
    }
    .nav-link:hover, .nav-link.active {
      background: rgba(99, 102, 241, 0.1);
      color: var(--primary);
    }
    .nav-link .icon {
      width: 20px;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
    }
    .sidebar-user {
      padding: 16px 24px;
      border-top: 1px solid var(--border-color);
      margin-top: auto;
    }
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: 700;
      color: white;
      flex-shrink: 0;
    }
    .user-name {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .role-chip {
      font-size: 0.7rem;
      background: rgba(99, 102, 241, 0.15);
      color: var(--primary);
      padding: 1px 8px;
      border-radius: 10px;
      font-weight: 500;
    }
  `]
})
export class SidebarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  currentUser = this.authService.currentUser;
  currentUrl = '';

  private readonly navItems: NavItem[] = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M8 4a.5.5 0 01.5.5V6a.5.5 0 01-1 0V4.5A.5.5 0 018 4zM3.732 5.732a.5.5 0 01.707 0l.915.914a.5.5 0 11-.708.708l-.914-.915a.5.5 0 010-.707zM2 10a.5.5 0 01.5-.5h1.586a.5.5 0 010 1H2.5A.5.5 0 012 10zm9.5 0a.5.5 0 01.5-.5h1.5a.5.5 0 010 1H12a.5.5 0 01-.5-.5zm.754-4.246a.389.389 0 00-.527-.02L7.547 9.31a.91.91 0 101.302 1.258l3.434-4.297a.389.389 0 00-.029-.518z"/><path fill-rule="evenodd" d="M0 10a8 8 0 1115.547 2.661c-.442 1.253-1.845 1.602-2.932 1.25C11.309 13.488 9.475 13 8 13c-1.474 0-3.31.488-4.615.911-1.087.352-2.49.003-2.932-1.25A7.988 7.988 0 010 10z"/></svg>',
      roles: ['Admin', 'Evaluator', 'Reviewer', 'Evaluatee']
    },
    {
      label: 'Users',
      route: '/users',
      icon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 100-6 3 3 0 000 6z"/><path fill-rule="evenodd" d="M5.216 14A2.238 2.238 0 015 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 005 9c-4 0-5 3-5 4s1 1 1 1h4.216z"/><path d="M4.5 8a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"/></svg>',
      roles: ['Admin']
    },
    {
      label: 'Departments',
      route: '/departments',
      icon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M1 2.5A1.5 1.5 0 012.5 1h3A1.5 1.5 0 017 2.5v3A1.5 1.5 0 015.5 7h-3A1.5 1.5 0 011 5.5v-3zm8 0A1.5 1.5 0 0110.5 1h3A1.5 1.5 0 0115 2.5v3A1.5 1.5 0 0113.5 7h-3A1.5 1.5 0 019 5.5v-3zm-8 8A1.5 1.5 0 012.5 9h3A1.5 1.5 0 017 10.5v3A1.5 1.5 0 015.5 15h-3A1.5 1.5 0 011 13.5v-3zm8 0A1.5 1.5 0 0110.5 9h3a1.5 1.5 0 011.5 1.5v3A1.5 1.5 0 0113.5 15h-3A1.5 1.5 0 019 13.5v-3z"/></svg>',
      roles: ['Admin']
    },
    {
      label: 'Templates',
      route: '/templates',
      icon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M5 10.5a.5.5 0 01.5-.5h2a.5.5 0 010 1h-2a.5.5 0 01-.5-.5zm0-2a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5zm0-2a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5zm0-2a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5z"/><path d="M3 0h10a2 2 0 012 2v12a2 2 0 01-2 2H3a2 2 0 01-2-2V2a2 2 0 012-2zm0 1a1 1 0 00-1 1v12a1 1 0 001 1h10a1 1 0 001-1V2a1 1 0 00-1-1H3z"/></svg>',
      roles: ['Admin']
    },
    {
      label: 'Assignments',
      route: '/assignments',
      icon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M2 2a2 2 0 012-2h8a2 2 0 012 2v13.5a.5.5 0 01-.777.416L8 13.101l-5.223 2.815A.5.5 0 012 15.5V2zm2-1a1 1 0 00-1 1v12.566l4.723-2.482a.5.5 0 01.554 0L13 14.566V2a1 1 0 00-1-1H4z"/></svg>',
      roles: ['Admin']
    },
    {
      label: 'My Evaluations',
      route: '/my-evaluations',
      icon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M10.97 4.97a.75.75 0 011.07 1.05l-3.99 4.99a.75.75 0 01-1.08.02L4.324 8.384a.75.75 0 111.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 01.02-.022z"/><path d="M0 2a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H2a2 2 0 01-2-2V2zm15 0a1 1 0 00-1-1H2a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V2z"/></svg>',
      roles: ['Evaluator']
    },
    {
      label: 'Review Evaluations',
      route: '/review-evaluations',
      icon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M2.5 3A1.5 1.5 0 001 4.5v.793c.026.009.051.02.076.032L7.674 8.51c.206.1.446.1.652 0l6.598-3.185A.755.755 0 0115 5.293V4.5A1.5 1.5 0 0013.5 3h-11z"/><path d="M15 6.954L8.978 9.86a2.25 2.25 0 01-1.956 0L1 6.954V11.5A1.5 1.5 0 002.5 13h11a1.5 1.5 0 001.5-1.5V6.954z"/></svg>',
      roles: ['Reviewer']
    },
    {
      label: 'Reports',
      route: '/reports',
      icon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M4 11H2v3h2v-3zm5-4H7v7h2V7zm5-5v12h-2V2h2zm-2-1a1 1 0 00-1 1v12a1 1 0 001 1h2a1 1 0 001-1V2a1 1 0 00-1-1h-2zM6 7a1 1 0 011-1h2a1 1 0 011 1v7a1 1 0 01-1 1H7a1 1 0 01-1-1V7zm-5 4a1 1 0 011-1h2a1 1 0 011 1v3a1 1 0 01-1 1H2a1 1 0 01-1-1v-3z"/></svg>',
      roles: ['Admin']
    },
  ];

  visibleNavItems = computed(() => {
    const role = this.authService.getRole();
    return this.navItems.filter(item => item.roles.includes(role));
  });

  constructor() {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      this.currentUrl = e.urlAfterRedirects;
    });
    this.currentUrl = this.router.url;
  }

  isActive(route: string): boolean {
    return this.currentUrl.startsWith(route);
  }

  navigate(route: string): void {
    this.router.navigate([route]);
  }

  getInitials(): string {
    const name = this.currentUser()?.fullName ?? '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }
}
