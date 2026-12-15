// ============================================================
// Libellés en français + formats (affichage uniquement)
// ============================================================
import {
  PlaceStatut,
  PlaceType,
  Role,
  StatutAbonnement,
  StatutReservation,
  TypeAbonnement,
  TypeUtilisateur,
  TypeVehicule,
} from './models';

// --- Libellés affichés (les valeurs du code restent sans accent) ---

export const LABELS_TYPE_PLACE: Record<PlaceType, string> = {
  STANDARD: 'Standard',
  PMR: 'PMR',
  VIP: 'VIP',
  ABONNE: 'Abonné',
  ELECTRIQUE: 'Électrique',
};

/** Noms des zones du parking (contexte Madagascar). */
export const ZONES: Record<string, string> = {
  A: 'Standard',
  B: 'VIP',
  C: 'Abonnés',
  D: 'Prioritaire',
  E: 'Deux-roues',
};

/** "A" -> "A – Standard". */
export function labelZone(zone: string): string {
  const nom = ZONES[zone];
  return nom ? `${zone} – ${nom}` : zone;
}

export const LABELS_STATUT_PLACE: Record<PlaceStatut, string> = {
  LIBRE: 'Libre',
  RESERVEE: 'Réservée',
  OCCUPEE: 'Occupée',
  HORS_SERVICE: 'Hors service',
};

export const LABELS_ROLES: Record<Role, string> = {
  ADMIN: 'Administrateur',
  MANAGER: 'Gestionnaire',
  OPERATOR: 'Agent',
  USER: 'Client',
};

export const LABELS_TYPE_USER: Record<TypeUtilisateur, string> = {
  STANDARD: 'Standard',
  VIP: 'VIP',
  PMR: 'PMR',
  ABONNE: 'Abonné',
};

export const LABELS_TYPE_VEHICULE: Record<TypeVehicule, string> = {
  MOTO: 'Moto',
  CITADINE: 'Citadine',
  BERLINE: 'Berline',
  SUV: 'SUV',
  PICKUP: 'Pick-up',
  UTILITAIRE: 'Utilitaire',
  CAMION: 'Camion',
};

export const LABELS_TYPE_ABONNEMENT: Record<TypeAbonnement, string> = {
  JOURNALIER: 'Journalier',
  HEBDOMADAIRE: 'Hebdomadaire',
  MENSUEL: 'Mensuel',
  ANNUEL: 'Annuel',
};

export const LABELS_STATUT_RESERVATION: Record<StatutReservation, string> = {
  PREVUE: 'Prévue',
  TERMINEE: 'Terminée',
  ANNULEE: 'Annulée',
};

export const LABELS_STATUT_ABONNEMENT: Record<StatutAbonnement, string> = {
  AVENIR: 'À venir',
  ACTIF: 'Actif',
  EXPIRE: 'Expiré',
  RESILIE: 'Résilié',
};

// --- Classe CSS « badge » selon le statut (couleurs du plan) ---

export function badgeStatutPlace(statut: PlaceStatut): string {
  return `badge badge-${statut.toLowerCase()}`;
}

export function badgeStatutReservation(statut: StatutReservation): string {
  return statut === 'PREVUE'
    ? 'badge badge-info'
    : statut === 'ANNULEE'
      ? 'badge badge-danger'
      : 'badge badge-neutre';
}

export function badgeStatutAbonnement(statut: StatutAbonnement): string {
  if (statut === 'ACTIF') return 'badge badge-libre';
  if (statut === 'EXPIRE') return 'badge badge-danger';
  if (statut === 'RESILIE') return 'badge badge-neutre';
  return 'badge badge-info';
}

// --- Formats ---

const deux = (n: number) => String(n).padStart(2, '0');

/** Date ISO locale ("2026-12-08T14:00") → "08/12/2026 14:00". */
export function fmtDateTime(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return `${deux(d.getDate())}/${deux(d.getMonth() + 1)}/${d.getFullYear()} ${deux(d.getHours())}:${deux(d.getMinutes())}`;
}

/** Date ISO ("2026-12-08") → "08/12/2026". */
export function fmtDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return `${deux(d.getDate())}/${deux(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Minutes → "2 h 30" ou "45 min". */
export function fmtDuree(minutes: number): string {
  if (minutes < 0) minutes = 0;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h > 0 ? `${h} h${m > 0 ? ` ${m} min` : ''}` : `${m} min`;
}

/** Heures (nombre décimal) → durée en minutes. */
export function heuresEnMinutes(heures: number): number {
  return Math.round(heures * 60);
}

/** Montant en ariary : "120 000 Ar" (entier, jamais de décimale). */
export function fmtAr(montant: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(Math.round(montant))} Ar`;
}

// --- Conversion pour les <input type="datetime-local"> / date ---

/** Heure courante au format local "2026-12-08T14:00" (jamais UTC). */
export function maintenantIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function versInputDateTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso.slice(0, 16);
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}T${deux(d.getHours())}:${deux(d.getMinutes())}`;
}

export function versInputDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso.slice(0, 10);
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}
