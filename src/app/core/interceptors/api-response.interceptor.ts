
import { HttpRequest, HttpHandlerFn, HttpEvent, HttpResponse, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiErrorResponse } from '../models';

/**
 * Functional HTTP interceptor to unwrap { code, data, detail? } and handle errors globally.
 */
export const apiResponseInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
  return next(req).pipe(
    map(event => {
      if (
        event instanceof HttpResponse &&
        event.body &&
        typeof event.body === 'object' &&
        event.body !== null &&
        'data' in event.body
      ) {
        // Unwrap the data property for success responses
        return event.clone({ body: event.body.data });
      }
      return event;
    }),
    catchError((error: HttpErrorResponse) => {
      let apiError: ApiErrorResponse;
      if (
        error.error &&
        typeof error.error === 'object' &&
        'code' in error.error &&
        'message' in error.error
      ) {
        apiError = {
          code: error.error.code,
          message: error.error.message,
          detail: error.error.detail,
          field: error.error.field,
          validation: error.error.validation
        };
      } else {
        apiError = {
          code: error.status,
          message: error.message,
          detail: error.statusText,
          field: undefined,
          validation: undefined
        };
      }
      return throwError(() => apiError);
    })
  );
};
