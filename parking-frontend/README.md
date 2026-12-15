# PARKA — Front Angular

Application **Angular 20** de PARKA (Parking Administration & Reservation).
Contexte **Madagascar** : ariary (Ar), donnees locales, dates JJ/MM/AAAA.
Interface sobre et moderne, **sans émoji**, code volontairement simple et lisible.

## Lancer le projet

```bash
cd parking-frontend
npm install
npm start        # → http://localhost:4200
```

Build de production : `npm run build` (résultat dans `dist/`).

## Les pages

| Page | Contenu |
|---|---|
| **Tableau de bord** | KPIs du jour (entrees, sorties, CA du mois, presents), occupation par zone, revenus, alertes (abonnements qui expirent, places hors service) |
| **Plan & places** | Plan visuel (libre / réservée / occupée / hors service), CRUD en modale |
| **Réservations** | Recherche, tri, filtres, pagination, conflits (409), proposition automatique de place |
| **Abonnements** | Journalier / hebdo / mensuel / annuel, statut calculé automatiquement |
| **Entrées / Sorties** | Libre → Occupée, Occupée → Libre + facture, historique paginé |
| **Facturation** | Factures, simulateur de tarif, forfait, réduction abonné, majoration des dépassements |
| **Véhicules** | CRUD véhicules |
| **Utilisateurs** | CRUD utilisateurs, roles affiches : Administrateur / Gestionnaire / Agent / Client |
| **Paramètres** | Identite du parking (nom, adresse, contacts), monnaie, fuseau, tarifs en vigueur |

## Connexion et comptes de demonstration

Le site demande une connexion (page `/login`). Comptes de demonstration,
identiques a ceux du backend :

| Email | Mot de passe | Role |
|---|---|---|
| admin&#64;parking.local | admin123 | Administrateur |
| manager&#64;parking.local | manager123 | Gestionnaire |
| operator&#64;parking.local | operator123 | Agent |
| user&#64;parking.local | user123 | Client |

La page d'inscription (`/inscription`) permet de creer un nouveau compte.
Session conservee dans le navigateur ; bouton « Se deconnecter » dans l'en-tete.

## Design system (`src/app/shared/`)

| Composant | Rôle |
|---|---|
| `toast.ts` | `ToastService` + notifications temporaires (succès / erreur) |
| `modal.ts` | Fenêtres modales des formulaires |
| `data-table.ts` | Tableau générique : colonnes, badges, actions, état vide |
| `pagination.ts` | Pagination des listes |

Les styles sont centralisés dans `src/styles.scss` (palette indigo, cartes, badges, plan).

## Architecture du code

```
src/app/
├── core/                       # couches « métier »
│   ├── models.ts               # types (Place, Reservation, Abonnement…)
│   ├── labels.ts               # libellés FR + formats
│   ├── mock-data.ts            # données de démonstration
│   ├── parking-api.service.ts  # API SIMULÉE (mêmes endpoints que Spring Boot)
│   ├── http-parking-api.ts     # VRAIE API (HttpClient) — même signature
│   ├── auth.interceptor.ts     # en-tête HTTP Basic
│   ├── tarif.service.ts        # calcul des tarifs
│   └── security.service.ts     # simulation des rôles
├── shared/                     # composants réutilisables
└── features/<page>/            # une page = un dossier (nom.ts + nom.html)
```

## Passer à la vraie API Spring Boot

1. Demarrer le backend : `cd parking && ./mvnw spring-boot:run`
2. Dans `src/environments/environment.ts` :

```ts
useMockApi: false,
basicAuth: { username: 'admin@parking.local', password: 'admin123' },
```

Le proxy `proxy.conf.json` relaie `/api` vers `http://localhost:8081`.
Les erreurs HTTP (400 / 404 / 409) sont traduites en messages par `HttpParkingApi`.
