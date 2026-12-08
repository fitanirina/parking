// ============================================================
// Simulation des droits par rôle (exigence : Spring Security)
// En production, ces vérifications existent aussi côté serveur.
// ============================================================
import { Injectable, signal } from '@angular/core';
import { Role } from './models';

@Injectable({ providedIn: 'root' })
export class SecurityService {
  /** Rôle de l'utilisateur connecté (sélecteur de démonstration dans l'en-tête). */
  readonly role = signal<Role>('ADMIN');

  setRole(role: Role): void {
    this.role.set(role);
  }

  /** Vrai si le rôle courant fait partie des rôles autorisés. */
  hasRole(...roles: Role[]): boolean {
    return roles.includes(this.role());
  }

  /** ADMIN = configuration, MANAGER = gestion métier, OPERATOR = opérations, USER = consultation. */
  get peutConfigurer(): boolean {
    return this.hasRole('ADMIN');
  }

  get peutGerer(): boolean {
    return this.hasRole('ADMIN', 'MANAGER');
  }

  get peutOperer(): boolean {
    return this.hasRole('ADMIN', 'MANAGER', 'OPERATOR');
  }
}
