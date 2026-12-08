import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LABELS_ROLES } from './core/labels';
import { Role } from './core/models';
import { SecurityService } from './core/security.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  // Navigation de la sidebar
  readonly nav = [
    { path: '/dashboard', label: 'Tableau de bord', icon: '📊' },
    { path: '/places', label: 'Plan & places', icon: '🅿️' },
    { path: '/reservations', label: 'Réservations', icon: '📅' },
    { path: '/abonnements', label: 'Abonnements', icon: '💳' },
    { path: '/mouvements', label: 'Entrées / Sorties', icon: '🚧' },
    { path: '/facturation', label: 'Facturation', icon: '🧾' },
    { path: '/vehicules', label: 'Véhicules', icon: '🚗' },
    { path: '/utilisateurs', label: 'Utilisateurs', icon: '👥' },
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
