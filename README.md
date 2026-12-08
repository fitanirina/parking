# parking

Ceci est un projet de gestion de parking.

## Structure

| Dossier | Rôle |
|---|---|
| `parking/` | **API REST Spring Boot** (architecture complet : controller/dto/entity/repository/service/exception/mapper/security, rôles, validation, transactions) — voir `parking/README.md` |
| `parking-frontend/` | **Front Angular** : plan des places, réservations, abonnements, entrées/sorties, facturation — voir `parking-frontend/README.md` |

## Démarrer

```bash
# 1. API (Java 17+)
cd parking && ./mvnw spring-boot:run        # → http://localhost:8080

# 2. Front (Node 18+)
cd parking-frontend && npm install && npm start   # → http://localhost:4200
```

Par défaut le front tourne avec une **API simulée** (aucun backend requis).
Pour le brancher au backend : `environment.useMockApi = false`
(détails dans `parking-frontend/README.md`).
