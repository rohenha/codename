import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { catchError, throwError } from "rxjs";

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 403) {
        // navigation + sonner
      }
      if (err.status === 401) {
        // déconnexion + redirect login
      }
      return throwError(() => err);
    })
  );
};
