# 🅿️ Gestion Parking — Front Angular

Application **Angular 20** qui remplace l'interface Thymeleaf du projet Spring Boot
« Système de gestion d'un parking ». Le code est volontairement simple et lisible.

## Lancer le projet

```bash
cd parking-frontend
npm install
npm start        # → http://localhost:4200
```

Build de production : `npm run build` (résultat dans `dist/`).

## Les 8 pages

| Page | Contenu |
|---|---|
| **Tableau de bord** | Taux d'occupation, occupation par zone, répartition, revenus |
| **Plan & places** | Plan visuel des places (libre / réservée / occupée / hors service), CRUD |
| **Réservations** | Recherche, tri, filtres, pagination, refus des chevauchements (409), proposition automatique de place |
| **Abonnements** | Journalier / hebdo / mensuel / annuel, statut calculé automatiquement |
| **Entrées / Sorties** | LIBRE → OCCUPÉE à l'entrée, OCCUPÉE → LIBRE à la sortie, historique paginé |
| **Facturation** | Factures, simulateur de tarif, forfait journalier, réduction abonné, majoration des dépassements |
| **Véhicules** | CRUD véhicules (plaque, marque, modèle, type, propriétaire) |
| **Utilisateurs** | CRUD utilisateurs, rôles ADMIN / MANAGER / OPERATOR / USER (sélecteur de démo dans l'en-tête) |

## Architecture du code

```
src/app/
├── core/                       # couches « métier »
│   ├── models.ts               # types (Place, Reservation, Abonnement…)
│   ├── labels.ts               # libellés FR + formats de date/heure/montant
│   ├── mock-data.ts            # données de démonstration
│   ├── parking-api.service.ts  # ⭐ API SIMULÉE (mêmes endpoints que Spring Boot)
│   ├── tarif.service.ts        # calcul des tarifs (exigences 8 et 9)
│   └── security.service.ts     # simulation des rôles
├── shared/pagination.ts        # composant de pagination réutilisable
└── features/<page>/            # une page = un dossier (nom.ts + nom.html)
```

## Brancher la vraie API REST Spring Boot

`parking-api.service.ts` **rejoue les endpoints** du cahier des charges
(`POST /api/parking/spaces`, `GET /api/reservations?page=…`, `POST /api/parking/entries`,
`POST /api/parking/exits`, `GET /api/parking/occupancy`…) et renvoie les mêmes
codes d'erreur (400 validation, 404 introuvable, 409 conflit).

Pour passer en réel :

1. Implémenter les mêmes méthodes avec `HttpClient` (même signature) ;
2. Ajouter un `proxy.conf.json` en dev (`/api` → `http://localhost:8080`) ;
3. Supprimer `mock-data.ts` quand le backend expose les données.
