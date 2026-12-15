// ============================================================
// Données de démonstration (simulent la base de données)
// Contexte : Madagascar — ariary (Ar), noms et véhicules locaux.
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

// --- Places : 5 zones (A Standard, B VIP, C Abonnés, D Prioritaire, E Deux-roues) ---
// Les places 1 à 25 sont référencées par les réservations / mouvements ci-dessous.

const places: Place[] = [];
let placeId = 1;
function addPlace(zone: string, type: Place['type'], statut: Place['statut'], numero: string) {
  places.push({ id: placeId++, numero, zone, type, statut });
}

// Zone A — Standard (principale, près de l'entrée)
addPlace('A', 'STANDARD', 'OCCUPEE', 'A-01');
addPlace('A', 'STANDARD', 'LIBRE', 'A-02');
addPlace('A', 'STANDARD', 'RESERVEE', 'A-03');
addPlace('A', 'STANDARD', 'RESERVEE', 'A-04');
addPlace('A', 'STANDARD', 'OCCUPEE', 'A-05');
addPlace('A', 'STANDARD', 'OCCUPEE', 'A-06');
addPlace('A', 'STANDARD', 'LIBRE', 'A-07');
addPlace('A', 'STANDARD', 'LIBRE', 'A-08');
addPlace('A', 'STANDARD', 'HORS_SERVICE', 'A-09');
addPlace('A', 'PMR', 'LIBRE', 'A-10');
addPlace('A', 'PMR', 'OCCUPEE', 'A-11');

// Zone B — VIP
addPlace('B', 'VIP', 'OCCUPEE', 'B-01');
addPlace('B', 'VIP', 'OCCUPEE', 'B-02');
addPlace('B', 'VIP', 'LIBRE', 'B-03');
addPlace('B', 'VIP', 'RESERVEE', 'B-04');
addPlace('B', 'VIP', 'LIBRE', 'B-05');
addPlace('B', 'VIP', 'LIBRE', 'B-06');
addPlace('B', 'STANDARD', 'OCCUPEE', 'B-07');
addPlace('B', 'STANDARD', 'LIBRE', 'B-08');

// Zone C — Abonnés
addPlace('C', 'ABONNE', 'LIBRE', 'C-01');
addPlace('C', 'ABONNE', 'LIBRE', 'C-02');
addPlace('C', 'ABONNE', 'OCCUPEE', 'C-03');
addPlace('C', 'ABONNE', 'LIBRE', 'C-04');
addPlace('C', 'STANDARD', 'HORS_SERVICE', 'C-05');
addPlace('C', 'PMR', 'LIBRE', 'C-06');

// Zone D — Prioritaire (places électriques incluses)
addPlace('D', 'STANDARD', 'LIBRE', 'D-01');
addPlace('D', 'STANDARD', 'OCCUPEE', 'D-02');
addPlace('D', 'ELECTRIQUE', 'RESERVEE', 'D-03');
addPlace('D', 'ELECTRIQUE', 'LIBRE', 'D-04');

// Zone E — Deux-roues
addPlace('E', 'STANDARD', 'OCCUPEE', 'E-01');
addPlace('E', 'STANDARD', 'LIBRE', 'E-02');
addPlace('E', 'STANDARD', 'LIBRE', 'E-03');
addPlace('E', 'STANDARD', 'RESERVEE', 'E-04');
addPlace('E', 'STANDARD', 'HORS_SERVICE', 'E-05');
addPlace('E', 'STANDARD', 'LIBRE', 'E-06');

// --- Utilisateurs (noms et coordonnées de démonstration) ---

const utilisateurs: Utilisateur[] = [
  { id: 1, nom: 'Andry Rakoto', email: 'andry.rakoto@parking.mg', telephone: '+261 34 12 345 67', role: 'ADMIN', type: 'VIP' },
  { id: 2, nom: 'Hery Randria', email: 'hery.randria@parking.mg', telephone: '+261 32 45 678 90', role: 'MANAGER', type: 'STANDARD' },
  { id: 3, nom: 'Mialy Rasoanaivo', email: 'mialy.rasoanaivo@parking.mg', telephone: '+261 33 21 456 78', role: 'OPERATOR', type: 'ABONNE' },
  { id: 4, nom: 'Fara Rakotomalala', email: 'fara.rakotomalala@parking.mg', telephone: '+261 34 98 765 43', role: 'USER', type: 'STANDARD' },
  { id: 5, nom: 'Tiana Andrianina', email: 'tiana.andrianina@parking.mg', telephone: '+261 32 11 22 33', role: 'USER', type: 'PMR' },
  { id: 6, nom: 'Njaka Rabe', email: 'njaka.rabe@parking.mg', telephone: '+261 33 66 77 88', role: 'USER', type: 'VIP' },
  { id: 7, nom: 'Fanja Ranaivo', email: 'fanja.ranaivo@parking.mg', telephone: '+261 34 55 44 33', role: 'OPERATOR', type: 'ABONNE' },
  { id: 8, nom: 'Rado Rakotoarisoa', email: 'rado.rakotoarisoa@parking.mg', telephone: '+261 32 70 80 90', role: 'USER', type: 'STANDARD' },
];

// --- Véhicules (parc rencontré à Madagascar — plaques de démonstration) ---

const vehicules: Vehicule[] = [
  { id: 1, plaque: '1234 AB', marque: 'Toyota', modele: 'Corolla', type: 'BERLINE', proprietaireId: 1 },
  { id: 2, plaque: '5678 TK', marque: 'Toyota', modele: 'Hilux', type: 'PICKUP', proprietaireId: 2 },
  { id: 3, plaque: '9012 MN', marque: 'Honda', modele: 'PCX', type: 'MOTO', proprietaireId: 3 },
  { id: 4, plaque: '3456 BC', marque: 'Peugeot', modele: '206', type: 'CITADINE', proprietaireId: 4 },
  { id: 5, plaque: '7890 RJ', marque: 'Toyota', modele: 'Land Cruiser', type: 'SUV', proprietaireId: 5 },
  { id: 6, plaque: '2345 PS', marque: 'Nissan', modele: 'Patrol', type: 'SUV', proprietaireId: 6 },
  { id: 7, plaque: '6789 LA', marque: 'Isuzu', modele: 'NNR', type: 'CAMION', proprietaireId: 7 },
  { id: 8, plaque: '4512 HT', marque: 'Suzuki', modele: 'Swift', type: 'CITADINE', proprietaireId: 8 },
  { id: 9, plaque: '8123 NK', marque: 'Toyota', modele: 'RAV4', type: 'SUV', proprietaireId: 1 },
  { id: 10, plaque: '1987 ZB', marque: 'Yamaha', modele: 'XMAX', type: 'MOTO', proprietaireId: 2 },
  { id: 11, plaque: '3690 QM', marque: 'Hyundai', modele: 'Tucson', type: 'SUV', proprietaireId: 4 },
  { id: 12, plaque: '5021 WD', marque: 'Nissan', modele: 'Navara', type: 'PICKUP', proprietaireId: 7 },
  { id: 13, plaque: '7402 JR', marque: 'Renault', modele: 'Duster', type: 'SUV', proprietaireId: 3 },
  { id: 14, plaque: '6014 TR', marque: 'Toyota', modele: 'Hiace', type: 'UTILITAIRE', proprietaireId: 8 },
  { id: 15, plaque: '9250 HL', marque: 'Mitsubishi', modele: 'L200', type: 'PICKUP', proprietaireId: 6 },
  { id: 16, plaque: '4803 VF', marque: 'Honda', modele: 'CR-V', type: 'SUV', proprietaireId: 5 },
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
  { id: 3, vehiculeId: 6, placeId: 6, entree: isoLocal(dateOffset(0, -4)) },                 // A-06
  { id: 4, vehiculeId: 9, placeId: 12, entree: isoLocal(dateOffset(0, -3)) },                // B-01
  { id: 5, vehiculeId: 3, placeId: 13, entree: isoLocal(dateOffset(0, -5)) },                // B-02
  { id: 6, vehiculeId: 4, placeId: 18, entree: isoLocal(dateOffset(0, -6)) },                // B-07
  { id: 7, vehiculeId: 5, placeId: 11, entree: isoLocal(dateOffset(0, -1)) },                // A-11 PMR (client PMR)
  { id: 8, vehiculeId: 7, placeId: 22, entree: isoLocal(dateOffset(0, -7)) },                // C-03
  // Mouvements terminés (historique)
  { id: 9, vehiculeId: 8, placeId: 19, entree: isoLocal(dateOffset(-1, 9)), sortie: isoLocal(dateOffset(-1, 13)) },
  { id: 10, vehiculeId: 1, placeId: 2, entree: isoLocal(dateOffset(-2, 8)), sortie: isoLocal(dateOffset(-2, 18)) },
  { id: 11, vehiculeId: 2, placeId: 7, entree: isoLocal(dateOffset(-2, 14)), sortie: isoLocal(dateOffset(-1, 10)) },
  { id: 12, vehiculeId: 5, placeId: 16, entree: isoLocal(dateOffset(-3, 10)), sortie: isoLocal(dateOffset(-3, 16)) },
  { id: 13, vehiculeId: 6, placeId: 4, entree: isoLocal(dateOffset(-4, 8)), sortie: isoLocal(dateOffset(-4, 20)) },
  { id: 14, vehiculeId: 9, placeId: 24, entree: isoLocal(dateOffset(-1, 7)), sortie: isoLocal(dateOffset(-1, 9)) },
];

// --- Factures des mouvements terminés (montants en ariary) ---

const factures: Facture[] = [
  {
    id: 1, mouvementId: 9, date: isoLocal(dateOffset(-1, 13)),
    dureePrevueMin: 240, dureeReelleMin: 240,
    montantBase: 8000, montantDepassement: 0, remiseAbonne: 0, montantTotal: 8000,
    detail: '4,0 h × 2 000 Ar (zone A) = 8 000 Ar',
  },
  {
    id: 2, mouvementId: 10, date: isoLocal(dateOffset(-2, 18)),
    dureePrevueMin: 600, dureeReelleMin: 600,
    montantBase: 8000, montantDepassement: 0, remiseAbonne: 2400, montantTotal: 5600,
    detail: '10,0 h × 2 000 Ar (zone A) = 20 000 Ar, plafonné au forfait journalier 8 000 Ar − 30 % abonné (2 400 Ar) = 5 600 Ar',
  },
  {
    id: 3, mouvementId: 11, date: isoLocal(dateOffset(-1, 10)),
    dureePrevueMin: 600, dureeReelleMin: 1260,
    montantBase: 8000, montantDepassement: 33000, remiseAbonne: 0, montantTotal: 41000,
    detail: '10,0 h × 2 000 Ar (zone A) = 20 000 Ar, plafonné au forfait journalier 8 000 Ar + 660 min supp. × 1,5 = 33 000 Ar = 41 000 Ar',
  },
  {
    id: 4, mouvementId: 12, date: isoLocal(dateOffset(-3, 16)),
    dureePrevueMin: 360, dureeReelleMin: 360,
    montantBase: 9000, montantDepassement: 0, remiseAbonne: 0, montantTotal: 9000,
    detail: '6,0 h × 1 500 Ar (zone B) = 9 000 Ar',
  },
  {
    id: 5, mouvementId: 13, date: isoLocal(dateOffset(-4, 20)),
    dureePrevueMin: 720, dureeReelleMin: 720,
    montantBase: 8000, montantDepassement: 0, remiseAbonne: 2400, montantTotal: 5600,
    detail: '12,0 h × 2 000 Ar (zone A) = 24 000 Ar, plafonné au forfait journalier 8 000 Ar − 30 % abonné (2 400 Ar) = 5 600 Ar',
  },
  {
    id: 6, mouvementId: 14, date: isoLocal(dateOffset(-1, 9)),
    dureePrevueMin: 0, dureeReelleMin: 120,
    montantBase: 2000, montantDepassement: 0, remiseAbonne: 0, montantTotal: 2000,
    detail: '2,0 h × 1 000 Ar (zone C) = 2 000 Ar',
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
