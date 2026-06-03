import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-page">
      <div class="login-container">
        <!-- Left Side: Branding -->
        <div class="branding-side d-none d-lg-flex">
          <div class="branding-content text-center">
            <div class="brand-icon mb-4">
              <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                <rect width="80" height="80" rx="20" fill="url(#brandGrad)"/>
                <path d="M20 40l12.5 12.5L60 27.5" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
                <defs>
                  <linearGradient id="brandGrad" x1="0" y1="0" x2="80" y2="80">
                    <stop offset="0%" stop-color="#6366f1"/>
                    <stop offset="100%" stop-color="#8b5cf6"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h1 class="brand-title">EvalSystem</h1>
            <p class="brand-subtitle">Employee Evaluation Platform</p>
            <div class="features mt-5">
              <div class="feature-item" *ngFor="let f of features">
                <span class="feature-icon">{{ f.icon }}</span>
                <span>{{ f.text }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Side: Form -->
        <div class="form-side">
          <div class="form-card animate__animated animate__fadeInRight">
            <div class="text-center mb-5">
              <div class="mobile-logo d-lg-none mb-3">
                <svg width="48" height="48" viewBox="0 0 80 80" fill="none">
                  <rect width="80" height="80" rx="20" fill="url(#mobileGrad)"/>
                  <path d="M20 40l12.5 12.5L60 27.5" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
                  <defs>
                    <linearGradient id="mobileGrad" x1="0" y1="0" x2="80" y2="80">
                      <stop offset="0%" stop-color="#6366f1"/>
                      <stop offset="100%" stop-color="#8b5cf6"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <h2 class="form-title">Welcome Back</h2>
              <p class="text-secondary">Sign in to your account</p>
            </div>

            <!-- Error Alert -->
            <div class="alert alert-danger alert-dark mb-4" *ngIf="errorMessage()">
              <svg width="16" height="16" fill="currentColor" class="me-2" viewBox="0 0 16 16">
                <path d="M8.982 1.566a1.13 1.13 0 00-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 01-1.1 0L7.1 5.995A.905.905 0 018 5zm.002 6a1 1 0 110 2 1 1 0 010-2z"/>
              </svg>
              {{ errorMessage() }}
            </div>

            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
              <!-- Email -->
              <div class="mb-4">
                <label class="form-label">Email Address</label>
                <div class="input-wrapper">
                  <span class="input-icon">
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M0 4a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H2a2 2 0 01-2-2V4zm2-1a1 1 0 00-1 1v.217l7 4.2 7-4.2V4a1 1 0 00-1-1H2zm13 2.383l-4.708 2.825L15 11.105V5.383zm-.034 6.876l-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 002 13h12a1 1 0 00.966-.741zM1 11.105l4.708-2.897L1 5.383v5.722z"/>
                    </svg>
                  </span>
                  <input
                    type="email"
                    formControlName="email"
                    class="form-control form-control-dark ps-5"
                    placeholder="Enter your email"
                    [class.is-invalid]="isFieldInvalid('email')"
                  />
                </div>
                <div class="invalid-feedback d-block" *ngIf="isFieldInvalid('email')">
                  <span *ngIf="loginForm.get('email')?.errors?.['required']">Email is required</span>
                  <span *ngIf="loginForm.get('email')?.errors?.['email']">Please enter a valid email</span>
                </div>
              </div>

              <!-- Password -->
              <div class="mb-4">
                <label class="form-label">Password</label>
                <div class="input-wrapper">
                  <span class="input-icon">
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M8 1a2 2 0 012 2v4H6V3a2 2 0 012-2zm3 6V3a3 3 0 00-6 0v4a2 2 0 00-2 2v5a2 2 0 002 2h6a2 2 0 002-2V9a2 2 0 00-2-2z"/>
                    </svg>
                  </span>
                  <input
                    [type]="showPassword() ? 'text' : 'password'"
                    formControlName="password"
                    class="form-control form-control-dark ps-5 pe-5"
                    placeholder="Enter your password"
                    [class.is-invalid]="isFieldInvalid('password')"
                  />
                  <button type="button" class="password-toggle" (click)="showPassword.set(!showPassword())">
                    <svg *ngIf="!showPassword()" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 011.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0114.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 011.172 8z"/>
                      <path d="M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM4.5 8a3.5 3.5 0 117 0 3.5 3.5 0 01-7 0z"/>
                    </svg>
                    <svg *ngIf="showPassword()" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7.028 7.028 0 00-2.79.588l.77.771A5.944 5.944 0 018 3.5c2.12 0 3.879 1.168 5.168 2.457A13.134 13.134 0 0114.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755-.165.165-.337.328-.517.486l.708.709z"/>
                      <path d="M11.297 9.176a3.5 3.5 0 00-4.474-4.474l.823.823a2.5 2.5 0 012.829 2.829l.822.822zm-2.943 1.299l.822.822a3.5 3.5 0 01-4.474-4.474l.823.823a2.5 2.5 0 002.829 2.829z"/>
                      <path d="M3.35 5.47c-.18.16-.353.322-.518.487A13.134 13.134 0 001.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7.029 7.029 0 018 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709z"/>
                      <path d="M13.646 14.354l-12-12 .708-.708 12 12-.708.708z"/>
                    </svg>
                  </button>
                </div>
                <div class="invalid-feedback d-block" *ngIf="isFieldInvalid('password')">
                  <span *ngIf="loginForm.get('password')?.errors?.['required']">Password is required</span>
                  <span *ngIf="loginForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</span>
                </div>
              </div>

              <!-- Submit -->
              <button
                type="submit"
                class="btn btn-primary w-100 btn-lg mt-2"
                [disabled]="loading()">
                <span *ngIf="loading()" class="spinner-border spinner-border-sm me-2"></span>
                <span>{{ loading() ? 'Signing In...' : 'Sign In' }}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .login-container {
      display: flex;
      width: 100%;
      max-width: 960px;
      min-height: 600px;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 32px 64px rgba(0,0,0,0.4);
      margin: 20px;
    }
    .branding-side {
      flex: 1;
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
    }
    .brand-title {
      font-size: 2.5rem;
      font-weight: 800;
      color: white;
      margin: 0;
    }
    .brand-subtitle {
      color: rgba(255,255,255,0.7);
      font-size: 1rem;
    }
    .feature-item {
      display: flex;
      align-items: center;
      gap: 12px;
      color: rgba(255,255,255,0.85);
      margin-bottom: 16px;
      font-size: 0.95rem;
    }
    .feature-icon {
      font-size: 1.2rem;
    }
    .form-side {
      flex: 0 0 420px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
    }
    .form-card {
      width: 100%;
    }
    .form-title {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .input-wrapper {
      position: relative;
    }
    .input-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-secondary);
      display: flex;
    }
    .password-toggle {
      position: absolute;
      right: 14px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      display: flex;
      padding: 0;
    }
    .alert-dark {
      background: rgba(239,68,68,0.1);
      border: 1px solid rgba(239,68,68,0.3);
      color: #ef4444;
      border-radius: 8px;
    }
    @media (max-width: 576px) {
      .form-side {
        flex: 1;
        padding: 24px;
      }
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  loading = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);

  features = [
    { icon: '📊', text: 'Real-time performance tracking' },
    { icon: '🎯', text: 'Goal-based evaluations' },
    { icon: '📈', text: 'Detailed analytics & reports' },
    { icon: '🔒', text: 'Role-based access control' },
  ];

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  isFieldInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const dto = this.loginForm.value as { email: string; password: string };

    this.authService.login(dto).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toastr.success(`Welcome back, ${res.fullName}!`, 'Login Successful');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err.error?.message || 'Invalid credentials. Please try again.';
        this.errorMessage.set(msg);
      }
    });
  }
}
