// ============================================================
// Données de démonstration (simulent la base de données)
// Dates relatives à aujourd'hui pour que la démo reste vivante.
// ============================================================
import {
  Abonnement,
  Facture,
  Mouvement,
  Place,
  Reservation,
  Utilisateur,
  Vehicule,
} from './models';

const now = new Date();

/** Ajoute `jours` jours et `heures` heures à maintenant. */
function dateOffset(jours: number, heures = 0, minutes = 0): Date {
  const d = new Date(now);
  d.setDate(d.getDate() + jours);
  d.setHours(d.getHours() + heures, d.getMinutes() + minutes, 0, 0);
  return d;
}

/** Date ISO locale sans secondes : "2026-12-08T14:00". */
function isoLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function jourISO(d: Date): string {
  return isoLocal(d).slice(0, 10);
}

// --- Places : 3 zones (A = principale, B, C) ---

const places: Place[] = [];
let placeId = 1;
function addPlace(zone: string, type: Place['type'], statut: Place['statut'], numero: string) {
  places.push({ id: placeId++, numero, zone, type, statut });
}

// Zone A — VIP / Standard (principale, près de l'entrée)
addPlace('A', 'VIP', 'OCCUPEE', 'A-01');
addPlace('A', 'VIP', 'LIBRE', 'A-02');
addPlace('A', 'VIP', 'RESERVEE', 'A-03');
addPlace('A', 'VIP', 'RESERVEE', 'A-04');
addPlace('A', 'STANDARD', 'OCCUPEE', 'A-05');
addPlace('A', 'STANDARD', 'OCCUPEE', 'A-06');
addPlace('A', 'STANDARD', 'LIBRE', 'A-07');
addPlace('A', 'STANDARD', 'LIBRE', 'A-08');
addPlace('A', 'STANDARD', 'HORS_SERVICE', 'A-09');
addPlace('A', 'PMR', 'LIBRE', 'A-10');
addPlace('A', 'PMR', 'OCCUPEE', 'A-11');

// Zone B — Abonnés / Standard
addPlace('B', 'ABONNE', 'OCCUPEE', 'B-01');
addPlace('B', 'ABONNE', 'OCCUPEE', 'B-02');
addPlace('B', 'ABONNE', 'LIBRE', 'B-03');
addPlace('B', 'ABONNE', 'RESERVEE', 'B-04');
addPlace('B', 'STANDARD', 'LIBRE', 'B-05');
addPlace('B', 'STANDARD', 'LIBRE', 'B-06');
addPlace('B', 'STANDARD', 'OCCUPEE', 'B-07');
addPlace('B', 'STANDARD', 'LIBRE', 'B-08');

// Zone C — Economique / Moto
addPlace('C', 'STANDARD', 'LIBRE', 'C-01');
addPlace('C', 'STANDARD', 'LIBRE', 'C-02');
addPlace('C', 'STANDARD', 'OCCUPEE', 'C-03');
addPlace('C', 'STANDARD', 'LIBRE', 'C-04');
addPlace('C', 'STANDARD', 'HORS_SERVICE', 'C-05');
addPlace('C', 'PMR', 'LIBRE', 'C-06');

// --- Utilisateurs ---

const utilisateurs: Utilisateur[] = [
  { id: 1, nom: 'Alice Rakoto', email: 'alice@example.com', telephone: '034 12 345 67', role: 'ADMIN', type: 'VIP' },
  { id: 2, nom: 'Benjamin Randria', email: 'benjamin@example.com', telephone: '034 22 345 67', role: 'MANAGER', type: 'STANDARD' },
  { id: 3, nom: 'Chantal Andry', email: 'chantal@example.com', telephone: '034 32 345 67', role: 'OPERATOR', type: 'ABONNE' },
  { id: 4, nom: 'David Hery', email: 'david@example.com', telephone: '034 42 345 67', role: 'USER', type: 'STANDARD' },
  { id: 5, nom: 'Estelle Niry', email: 'estelle@example.com', telephone: '034 52 345 67', role: 'USER', type: 'PMR' },
  { id: 6, nom: 'Farid Hassan', email: 'farid@example.com', telephone: '034 62 345 67', role: 'USER', type: 'VIP' },
  { id: 7, nom: 'Grace Ranaivo', email: 'grace@example.com', telephone: '034 72 345 67', role: 'OPERATOR', type: 'ABONNE' },
  { id: 8, nom: 'Hery Solo', email: 'hery@example.com', telephone: '034 82 345 67', role: 'USER', type: 'STANDARD' },
];

// --- Véhicules ---

const vehicules: Vehicule[] = [
  { id: 1, plaque: 'ABC 123', marque: 'Toyota', modele: 'Yaris', type: 'VOITURE', proprietaireId: 1 },
  { id: 2, plaque: 'DEF 456', marque: 'Renault', modele: 'Clio', type: 'VOITURE', proprietaireId: 2 },
  { id: 3, plaque: 'GHI 789', marque: 'Honda', modele: 'PCX', type: 'MOTO', proprietaireId: 3 },
  { id: 4, plaque: 'JKL 012', marque: 'Peugeot', modele: '208', type: 'VOITURE', proprietaireId: 4 },
  { id: 5, plaque: 'MNO 345', marque: 'Mercedes', modele: 'Classe C', type: 'VOITURE', proprietaireId: 5 },
  { id: 6, plaque: 'PQR 678', marque: 'Tesla', modele: 'Model 3', type: 'ELECTRIQUE', proprietaireId: 6 },
  { id: 7, plaque: 'STU 901', marque: 'Iveco', modele: 'Daily', type: 'CAMION', proprietaireId: 7 },
  { id: 8, plaque: 'VWX 234', marque: 'Suzuki', modele: 'Swift', type: 'VOITURE', proprietaireId: 8 },
  { id: 9, plaque: 'YZA 567', marque: 'Hyundai', modele: 'Kona', type: 'ELECTRIQUE', proprietaireId: 1 },
  { id: 10, plaque: 'BCD 890', marque: 'Kawasaki', modele: 'Z400', type: 'MOTO', proprietaireId: 2 },
];

// --- Réservations (quelques-unes dans le futur proche) ---

const reservations: Reservation[] = [
  {
    id: 1, utilisateurId: 6, vehiculeId: 6, placeId: 3,
    arriveePrevue: isoLocal(dateOffset(0, 2)), departPrevue: isoLocal(dateOffset(0, 5)),
    statut: 'PREVUE',
  },
  {
    id: 2, utilisateurId: 4, vehiculeId: 4, placeId: 4,
    arriveePrevue: isoLocal(dateOffset(1, 8)), departPrevue: isoLocal(dateOffset(1, 12)),
    statut: 'PREVUE',
  },
  {
    id: 3, utilisateurId: 7, vehiculeId: 7, placeId: 15,
    arriveePrevue: isoLocal(dateOffset(1, 0)), departPrevue: isoLocal(dateOffset(1, 6)),
    statut: 'PREVUE',
  },
  {
    id: 4, utilisateurId: 3, vehiculeId: 3, placeId: 14,
    arriveePrevue: isoLocal(dateOffset(-2, 9)), departPrevue: isoLocal(dateOffset(-2, 17)),
    statut: 'TERMINEE',
  },
  {
    id: 5, utilisateurId: 8, vehiculeId: 8, placeId: 19,
    arriveePrevue: isoLocal(dateOffset(-1, 10)), departPrevue: isoLocal(dateOffset(-1, 14)),
    statut: 'ANNULEE',
  },
];

// --- Abonnements ---

const abonnements: Abonnement[] = [
  { id: 1, utilisateurId: 3, vehiculeId: 3, type: 'MENSUEL', debut: jourISO(dateOffset(-10)), fin: jourISO(dateOffset(20)), resilie: false },
  { id: 2, utilisateurId: 7, vehiculeId: 7, type: 'ANNUEL', debut: jourISO(dateOffset(-100)), fin: jourISO(dateOffset(265)), resilie: false },
  { id: 3, utilisateurId: 1, vehiculeId: 9, type: 'HEBDOMADAIRE', debut: jourISO(dateOffset(-2)), fin: jourISO(dateOffset(5)), resilie: false },
  { id: 4, utilisateurId: 8, vehiculeId: 8, type: 'JOURNALIER', debut: jourISO(dateOffset(1)), fin: jourISO(dateOffset(1)), resilie: false },
  { id: 5, utilisateurId: 4, vehiculeId: 4, type: 'MENSUEL', debut: jourISO(dateOffset(-60)), fin: jourISO(dateOffset(-30)), resilie: false },
];

// --- Mouvements : véhicules actuellement dans le parking ---

const mouvements: Mouvement[] = [
  { id: 1, vehiculeId: 1, placeId: 1, entree: isoLocal(dateOffset(0, -2)) },                 // A-01 occupée
  { id: 2, vehiculeId: 2, placeId: 5, entree: isoLocal(dateOffset(0, -1, -30)) },            // A-05
  { id: 3, vehiculeId: 5, placeId: 6, entree: isoLocal(dateOffset(0, -4)) },                 // A-06
  { id: 4, vehiculeId: 9, placeId: 12, entree: isoLocal(dateOffset(0, -3)) },                // B-01
  { id: 5, vehiculeId: 3, placeId: 13, entree: isoLocal(dateOffset(0, -5)) },                // B-02
  { id: 6, vehiculeId: 4, placeId: 18, entree: isoLocal(dateOffset(0, -6)) },                // B-07
  { id: 7, vehiculeId: 6, placeId: 11, entree: isoLocal(dateOffset(0, -1)) },                // A-11 PMR
  { id: 8, vehiculeId: 7, placeId: 22, entree: isoLocal(dateOffset(0, -7)) },                // C-03
  // Mouvements terminés (historique)
  { id: 9, vehiculeId: 8, placeId: 19, entree: isoLocal(dateOffset(-1, 9)), sortie: isoLocal(dateOffset(-1, 13)) },
  { id: 10, vehiculeId: 1, placeId: 2, entree: isoLocal(dateOffset(-2, 8)), sortie: isoLocal(dateOffset(-2, 18)) },
  { id: 11, vehiculeId: 2, placeId: 7, entree: isoLocal(dateOffset(-2, 14)), sortie: isoLocal(dateOffset(-1, 10)) },
  { id: 12, vehiculeId: 5, placeId: 16, entree: isoLocal(dateOffset(-3, 10)), sortie: isoLocal(dateOffset(-3, 16)) },
  { id: 13, vehiculeId: 6, placeId: 4, entree: isoLocal(dateOffset(-4, 8)), sortie: isoLocal(dateOffset(-4, 20)) },
  { id: 14, vehiculeId: 9, placeId: 24, entree: isoLocal(dateOffset(-1, 7)), sortie: isoLocal(dateOffset(-1, 9)) },
];

// --- Factures des mouvements terminés ---

const factures: Facture[] = [
  {
    id: 1, mouvementId: 9, date: isoLocal(dateOffset(-1, 13)),
    dureePrevueMin: 240, dureeReelleMin: 240,
    montantBase: 8, montantDepassement: 0, remiseAbonne: 0, montantTotal: 8,
    detail: '4 h × 2,00 € (zone A) = 8,00 €',
  },
  {
    id: 2, mouvementId: 10, date: isoLocal(dateOffset(-2, 18)),
    dureePrevueMin: 600, dureeReelleMin: 600,
    montantBase: 15, montantDepassement: 0, remiseAbonne: 4.5, montantTotal: 10.5,
    detail: 'Forfait journalier 15,00 € − 30 % abonné = 10,50 €',
  },
  {
    id: 3, mouvementId: 11, date: isoLocal(dateOffset(-1, 10)),
    dureePrevueMin: 0, dureeReelleMin: 1260,
    montantBase: 15, montantDepassement: 9, remiseAbonne: 0, montantTotal: 24,
    detail: 'Forfait journalier 15,00 € + 7 h supp. × 1,50 € × 1,5 = 9,00 €',
  },
  {
    id: 4, mouvementId: 12, date: isoLocal(dateOffset(-3, 16)),
    dureePrevueMin: 360, dureeReelleMin: 360,
    montantBase: 9, montantDepassement: 0, remiseAbonne: 0, montantTotal: 9,
    detail: '6 h × 1,50 € (zone B) = 9,00 €',
  },
  {
    id: 5, mouvementId: 13, date: isoLocal(dateOffset(-4, 20)),
    dureePrevueMin: 720, dureeReelleMin: 720,
    montantBase: 15, montantDepassement: 0, remiseAbonne: 4.5, montantTotal: 10.5,
    detail: 'Forfait journalier 15,00 € − 30 % abonné = 10,50 €',
  },
  {
    id: 6, mouvementId: 14, date: isoLocal(dateOffset(-1, 9)),
    dureePrevueMin: 0, dureeReelleMin: 120,
    montantBase: 2.4, montantDepassement: 0, remiseAbonne: 0, montantTotal: 2.4,
    detail: '2 h × 1,20 € (zone C) = 2,40 €',
  },
];

export const MOCK = {
  places,
  utilisateurs,
  vehicules,
  reservations,
  abonnements,
  mouvements,
  factures,
};
