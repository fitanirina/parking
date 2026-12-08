import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

/**
 * Ajoute l'en-tete HTTP Basic aux appels API
 * (comptes definis dans SecurityConfig côté Spring Boot).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (environment.useMockApi || !environment.basicAuth.username) {
    return next(req);
  }
  const credentials = btoa(`${environment.basicAuth.username}:${environment.basicAuth.password}`);
  return next(req.clone({ setHeaders: { Authorization: `Basic ${credentials}` } }));
};
