import { inject, Injector } from '@angular/core';
import { HttpRequest, HttpHandlerFn, HttpEvent, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth/auth.service';

/**
 * Determines if a request URL represents a protected API endpoint that requires authentication
 * @param url The request URL
 * @returns true if the endpoint requires authentication and should trigger logout on 401/403
 */
function isProtectedEndpoint(url: string): boolean {
  // Public endpoints that should NOT trigger logout on 401/403
  const publicPatterns = [
    '/users/auth/google',   // Google OAuth URL endpoint
    // Add more public patterns as needed
  ];

  // First check if it's a known public endpoint
  if (publicPatterns.some(pattern => url.includes(pattern))) {
    return false;
  }

  // All other API endpoints are considered protected and should trigger logout on 401/403
  // This includes: /api/*, /users/me, /admin/*, etc.
  return url.includes('/api/') || 
         url.includes('/users/me') || 
         url.includes('/admin/') || 
         url.includes('/auth/logout');
}

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
  const injector = inject(Injector);

  // No need to add Authorization header since we're using cookies
  // The browser automatically sends cookies with requests
  const authReq = req.clone({
    setHeaders: {
      'Content-Type': 'application/json'
    },
    withCredentials: true // Ensure cookies are sent with requests
  });

  // Handle the request and catch authentication errors
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Only trigger logout for protected endpoints that return 401/403
      if ((error.status === 401 || error.status === 403) && isProtectedEndpoint(req.url)) {
        // Use lazy injection to avoid circular dependency
        const authService = injector.get(AuthService);
        // Token is invalid or expired, logout and redirect to login
        authService.logout();
      }

      // For all other cases (including 401/403 on public endpoints),
      // just propagate the error to be handled by the calling component/service
      return throwError(() => error);
    })
  );
};