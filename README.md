# PARKA — Parking Administration & Reservation

Projet de gestion de parking adapte au contexte **Madagascar** : montants en
**ariary (Ar)**, donnees de demonstration locales (noms, +261, vehicules),
fuseau horaire `Indian/Antananarivo`, interface en francais.

## Structure

| Dossier | Rôle |
|---|---|
| `parking/` | **API REST Spring Boot** (architecture complet : controller/dto/entity/repository/service/exception/mapper/security, rôles, validation, transactions) — voir `parking/README.md` |
| `parking-frontend/` | **Front Angular** : plan des places, réservations, abonnements, entrées/sorties, facturation — voir `parking-frontend/README.md` |

## Démarrer

```bash
# 1. API (Java 17+) — Windows : double-clic sur parking\demarrer-backend.bat
cd parking && ./mvnw spring-boot:run        # → http://localhost:8081

# 2. Front (Node 18+)
cd parking-frontend && npm install && npm start   # → http://localhost:4200
```

Par défaut le front tourne avec une **API simulée** (aucun backend requis).
Pour le brancher au backend : `environment.useMockApi = false`
(détails dans `parking-frontend/README.md`).
