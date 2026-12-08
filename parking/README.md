# API REST — Gestion de parking (Spring Boot)

Backend Spring Boot du projet « Système de gestion d'un parking ».

## Lancer le projet

```bash
cd parking
./mvnw spring-boot:run      # (ou mvn spring-boot:run)
```

- API : `http://localhost:8080/api/...`
- Console H2 : `http://localhost:8080/h2-console` (JDBC URL `jdbc:h2:mem:parking`, user `sa`)

## Architecture respectant le cahier des charges

```
com.example.parking
├── config/          # WebConfig (CORS), JacksonConfig (dates ISO), DataSeeder
├── controller/rest/ # Place, Reservation, Abonnement, Mouvement, Vehicule, Utilisateur, Stats
├── dto/
│   ├── request/     # CreatePlaceRequest, CreateReservationRequest, ... (jakarta validation)
│   └── response/    # PlaceResponse, PageResponse<T>, OccupancyResponse, ...
├── entity/          # Place, Utilisateur, Vehicule, Reservation, Abonnement, Mouvement, Facture
├── repository/      # Spring Data JPA (+ Specification pour la pagination)
├── service/         # interfaces
│   └── impl/        # implementations @Transactional
├── exception/       # ResourceNotFound, Business, Conflict, InvalidOperation + @RestControllerAdvice
├── mapper/          # DTO requete -> entite
├── security/        # SecurityConfig : HTTP Basic + 4 roles
└── util/            # TimeUtil
```

## Endpoints principaux

| Méthode | URL | Remarque |
|---|---|---|
| GET | `/api/parking/spaces?search=&zone=&type=&statut=` | liste filtree |
| GET | `/api/parking/spaces/available` | places libres |
| GET | `/api/parking/spaces/proposer?utilisateurId=&arrivee=&depart=` | attribution automatique |
| POST | `/api/parking/spaces` | **201 Created** + `Location` |
| GET | `/api/reservations?page=0&size=10&sort=arriveePrevue,desc&search=&statut=` | pagination / tri |
| POST | `/api/reservations` | **409** si chevauchement |
| POST | `/api/parking/entries` | LIBRE → OCCUPÉE (201) |
| POST | `/api/parking/exits` | OCCUPÉE → LIBRE + facture |
| GET | `/api/parking/movements` / `/open` | historique paginé / presents |
| GET/POST | `/api/subscriptions` | abonnements (statut auto) |
| GET | `/api/parking/occupancy` / `/revenue` / `/factures` | statistiques |
| CRUD | `/api/vehicles`, `/api/users` | users en écriture : ADMIN seul |

## Rôles (Spring Security, HTTP Basic)

| Compte | Mot de passe | Rôle |
|---|---|---|
| `admin@parking.local` | `admin123` | ADMIN (configuration) |
| `manager@parking.local` | `manager123` | MANAGER (gestion métier) |
| `operator@parking.local` | `operator123` | OPERATOR (entrées/sorties) |
| `user@parking.local` | `user123` | USER (consultation) |

Codes d'erreur : **400** validation · **404** ressource inexistante · **409** conflit (doublon, chevauchement, place occupée) — tous renvoyés au format `{ "status", "message", "errors" }` par `GlobalExceptionHandler`.

## Lier le front Angular

Dans `parking-frontend/src/environments/environment.ts` :

```ts
useMockApi: false,               // passe de l'API simulee a l'API reelle
basicAuth: { username: 'admin@parking.local', password: 'admin123' },
```

Le developpeur Angular relaie `/api` vers `:8080` via `proxy.conf.json`.
