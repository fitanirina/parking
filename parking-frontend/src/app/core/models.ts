// ============================================================
// Modèles métier du parking (miroir des entités/DTO du backend)
// ============================================================

// --- Enumérations (valeurs sans accent pour rester simples) ---

export type PlaceType = 'STANDARD' | 'PMR' | 'VIP' | 'ABONNE' | 'ELECTRIQUE';
export type PlaceStatut = 'LIBRE' | 'RESERVEE' | 'OCCUPEE' | 'HORS_SERVICE';

export type Role = 'ADMIN' | 'MANAGER' | 'OPERATOR' | 'USER';
export type TypeUtilisateur = 'STANDARD' | 'VIP' | 'PMR' | 'ABONNE';
export type TypeVehicule = 'MOTO' | 'CITADINE' | 'BERLINE' | 'SUV' | 'PICKUP' | 'UTILITAIRE' | 'CAMION';
export type TypeAbonnement = 'JOURNALIER' | 'HEBDOMADAIRE' | 'MENSUEL' | 'ANNUEL';

export type StatutReservation = 'PREVUE' | 'TERMINEE' | 'ANNULEE';
export type StatutAbonnement = 'AVENIR' | 'ACTIF' | 'EXPIRE' | 'RESILIE';

// --- Entités ---

/** Place de parking : numéro, zone, type, statut (exigence 3). */
export interface Place {
  id: number;
  numero: string; // ex. "A-01"
  zone: string; // ex. "A"
  type: PlaceType;
  statut: PlaceStatut;
}

/** Utilisateur du système (exigence : gestion des utilisateurs + rôles). */
export interface Utilisateur {
  id: number;
  nom: string;
  email: string;
  telephone: string;
  role: Role;
  type: TypeUtilisateur; // type pour la tarification (VIP, PMR, ...)
}

/** Véhicule (exigence : gestion des véhicules). */
export interface Vehicule {
  id: number;
  plaque: string;
  marque: string;
  modele: string;
  type: TypeVehicule;
  proprietaireId: number;
}

/** Réservation (exigence 4). */
export interface Reservation {
  id: number;
  utilisateurId: number;
  vehiculeId: number;
  placeId: number;
  arriveePrevue: string; // "2026-12-08T14:00"
  departPrevue: string;
  statut: StatutReservation;
}

/** Abonnement (exigence 5). */
export interface Abonnement {
  id: number;
  utilisateurId: number;
  vehiculeId: number;
  type: TypeAbonnement;
  debut: string; // "2026-12-01"
  fin: string; // "2027-01-01"
  resilie: boolean;
}

/** Entrée / sortie d'un véhicule (exigence 6). */
export interface Mouvement {
  id: number;
  vehiculeId: number;
  placeId: number;
  reservationId?: number;
  entree: string; // ISO local
  sortie?: string; // undefined = véhicule encore présent
}

/** Facture générée à la sortie (exigences 8 et 9). */
export interface Facture {
  id: number;
  mouvementId: number;
  date: string;
  dureePrevueMin: number;
  dureeReelleMin: number;
  montantBase: number;
  montantDepassement: number; // heures supplémentaires
  remiseAbonne: number;
  montantTotal: number;
  detail: string; // explication lisible du calcul
}

// --- Utilitaires de requête / réponse ---

/** Page de résultats (exigence : recherche, filtrage, pagination). */
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

export interface ReserverQuery {
  page: number;
  size: number;
  sort: string; // ex. "arriveePrevue,desc"
  search: string;
  statut: StatutReservation | '';
}

/** Données du tableau de bord. */
export interface Occupancy {
  total: number;
  libres: number;
  reservees: number;
  occupees: number;
  horsService: number;
  tauxOccupation: number; // 0..100
  parZone: { zone: string; total: number; occupees: number }[];
}

export interface Revenue {
  aujourdhui: number;
  total: number;
  nbFactures: number;
  nbDepassements: number;
}
