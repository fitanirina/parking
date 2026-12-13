import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Page protegee : sans session -> redirection vers /login. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.connecte() ? true : router.createUrlTree(['/login']);
};

/** Pages de connexion : deja connecte -> redirection vers le tableau de bord. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.connecte() ? router.createUrlTree(['/dashboard']) : true;
};
