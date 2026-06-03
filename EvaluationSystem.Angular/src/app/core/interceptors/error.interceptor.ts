import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);
  const spinner = inject(NgxSpinnerService);
  const authService = inject(AuthService);

  spinner.show();

  return next(req).pipe(
    catchError(error => {
      switch (error.status) {
        case 401:
          authService.logout();
          break;
        case 403:
          toastr.error('Access Denied', 'Forbidden');
          break;
        case 500:
          toastr.error('Server error, please try again', 'Server Error');
          break;
        default:
          if (error.status !== 0) {
            const msg = error.error?.message || error.message || 'An error occurred';
            toastr.error(msg, `Error ${error.status}`);
          }
          break;
      }
      return throwError(() => error);
    }),
    finalize(() => spinner.hide())
  );
};
