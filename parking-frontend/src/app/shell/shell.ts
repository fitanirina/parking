import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LABELS_ROLES } from '../core/labels';
import { AuthService } from '../core/auth.service';
import { SecurityService } from '../core/security.service';
import { ToastService } from '../shared/toast';

/** Coquille de l'application : barre laterale + en-tete + page courante. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
})
export class Shell {
  readonly nav = [
    { path: '/dashboard', label: 'Tableau de bord' },
    { path: '/places', label: 'Plan & places' },
    { path: '/reservations', label: 'Réservations' },
    { path: '/abonnements', label: 'Abonnements' },
    { path: '/mouvements', label: 'Entrées / sorties' },
    { path: '/facturation', label: 'Facturation' },
    { path: '/vehicules', label: 'Véhicules' },
    { path: '/utilisateurs', label: 'Utilisateurs' },
  ];

  readonly labelsRoles = LABELS_ROLES;
  readonly dateDuJour = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  constructor(
    public auth: AuthService,
    public security: SecurityService,
    private router: Router,
    private toast: ToastService,
  ) {}

  get initiales(): string {
    return this.auth.initiales;
  }

  get nomUtilisateur(): string {
    return this.auth.session()?.nom ?? '';
  }

  get roleUtilisateur(): string {
    return this.labelsRoles[this.security.role()];
  }

  seDeconnecter(): void {
    this.auth.deconnecter();
    this.toast.info('Vous êtes déconnecté.');
    void this.router.navigate(['/login']);
  }
}
