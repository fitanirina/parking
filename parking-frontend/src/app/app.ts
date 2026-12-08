import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LABELS_ROLES } from './core/labels';
import { Role } from './core/models';
import { SecurityService } from './core/security.service';
import { Toasts } from './shared/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, Toasts],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  /** Navigation de la barre laterale. */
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

  readonly roles = Object.keys(LABELS_ROLES) as Role[];
  readonly labelsRoles = LABELS_ROLES;
  readonly dateDuJour = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  constructor(public security: SecurityService) {}
}
