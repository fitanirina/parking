import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { Shell } from './shell/shell';

// Pages de connexion (hors coquille, plein ecran)
export const routes: Routes = [
  {
    path: 'login',
    title: 'Connexion',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: 'inscription',
    title: 'Inscription',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/inscription').then((m) => m.Inscription),
  },

  // Application protegee : barre laterale + en-tete (guard = session requise)
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'Tableau de bord',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'places',
        title: 'Places',
        loadComponent: () => import('./features/places/places').then((m) => m.Places),
      },
      {
        path: 'reservations',
        title: 'Réservations',
        loadComponent: () => import('./features/reservations/reservations').then((m) => m.Reservations),
      },
      {
        path: 'abonnements',
        title: 'Abonnements',
        loadComponent: () => import('./features/abonnements/abonnements').then((m) => m.Abonnements),
      },
      {
        path: 'mouvements',
        title: 'Entrées / Sorties',
        loadComponent: () => import('./features/mouvements/mouvements').then((m) => m.Mouvements),
      },
      {
        path: 'facturation',
        title: 'Facturation',
        loadComponent: () => import('./features/facturation/facturation').then((m) => m.Facturation),
      },
      {
        path: 'vehicules',
        title: 'Véhicules',
        loadComponent: () => import('./features/vehicules/vehicules').then((m) => m.Vehicules),
      },
      {
        path: 'utilisateurs',
        title: 'Utilisateurs',
        loadComponent: () => import('./features/utilisateurs/utilisateurs').then((m) => m.Utilisateurs),
      },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];
