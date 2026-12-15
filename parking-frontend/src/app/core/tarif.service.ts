// ============================================================
// Tarification (exigences 8 et 9) — tout le calcul au même endroit
// ============================================================
import { Injectable } from '@angular/core';
import { TypeUtilisateur } from './models';
import { fmtAr } from './labels';

/**
 * Tarif horaire par zone, en ariary (Ar) — Madagascar.
 * Configurable : ces valeurs sont des exemples de demonstration.
 */
export const TARIFS_HORAIRE: Record<string, number> = {
  A: 2000, // zone Standard
  B: 1500, // zone VIP
  C: 1000, // zone Abonnes
  D: 2500, // zone Prioritaire
  E: 500, // zone Deux-roues
};

export const TARIF_MINIMUM = 1000; // montant minimum d'une sortie (Ar)
export const FORFAIT_JOURNALIER = 8000; // plafond par journee de stationnement (Ar)
export const REMISE_ABONNE = 0.3; // -30 % pour les abonnés valides
export const MAJORATION_DEPASSEMENT = 1.5; // majoration des heures supplémentaires

export interface CalculTarifInput {
  dureePrevueMin: number; // durée réservée (0 = sans réservation)
  dureeReelleMin: number; // durée réelle du stationnement
  zone: string;
  typeUtilisateur: TypeUtilisateur;
  abonnementValide: boolean;
}

export interface CalculTarif {
  montantBase: number;
  montantDepassement: number;
  remiseAbonne: number;
  montantTotal: number;
  detail: string;
}

/** Différence en minutes entre deux dates ISO. */
export function dureeMinutes(debut: string, fin: string): number {
  return Math.max(0, Math.round((new Date(fin).getTime() - new Date(debut).getTime()) / 60000));
}

@Injectable({ providedIn: 'root' })
export class TarifService {
  /**
   * Calcule le montant à payer :
   *  1. durée normale (min(réelle, prévue)) au tarif de la zone ;
   *  2. plafonné au forfait journalier ;
   *  3. heures supplémentaires facturées avec majoration (exigence 9) ;
   *  4. remise de 30 % si l'abonnement est valide ;
   *  5. application du tarif minimum.
   */
  calculer(input: CalculTarifInput): CalculTarif {
    const tarifHoraire = TARIFS_HORAIRE[input.zone] ?? TARIFS_HORAIRE['C'];
    const dureePrevue = Math.max(0, input.dureePrevueMin);
    const dureeReelle = Math.max(0, input.dureeReelleMin);

    // 1. heures « normales » : la partie prévue (ou toute la durée si pas de réservation)
    const dureeNormale = dureePrevue > 0 ? Math.min(dureeReelle, dureePrevue) : dureeReelle;
    let base = (dureeNormale / 60) * tarifHoraire;
    const parts: string[] = [];
    parts.push(`${(dureeNormale / 60).toFixed(1).replace('.', ',')} h × ${fmtAr(tarifHoraire)} (zone ${input.zone})`);

    // 2. forfait journalier : on ne depasse jamais 8 000 Ar par journee
    if (base > FORFAIT_JOURNALIER) {
      base = FORFAIT_JOURNALIER;
      parts.push(`plafonné au forfait journalier ${fmtAr(FORFAIT_JOURNALIER)}`);
    }

    // 3. heures supplémentaires (dépassement de l'horaire prévu) : majorées
    const heuresSup = dureePrevue > 0 ? Math.max(0, dureeReelle - dureePrevue) : 0;
    const depassement = (heuresSup / 60) * tarifHoraire * MAJORATION_DEPASSEMENT;
    if (heuresSup > 0) {
      parts.push(`+ ${heuresSup} min supp. × ${MAJORATION_DEPASSEMENT} = ${fmtAr(depassement)}`);
    }

    let total = base + depassement;

    // 4. remise abonné (-30 %)
    let remise = 0;
    if (input.abonnementValide && total > 0) {
      remise = total * REMISE_ABONNE;
      total -= remise;
      parts.push(`− 30 % abonné (${fmtAr(remise)})`);
    }

    // 5. tarif minimum
    if (total > 0 && total < TARIF_MINIMUM) {
      total = TARIF_MINIMUM;
      parts.push(`tarif minimum ${fmtAr(TARIF_MINIMUM)}`);
    }

    return {
      montantBase: arrondi(base),
      montantDepassement: arrondi(depassement),
      remiseAbonne: arrondi(remise),
      montantTotal: arrondi(total),
      detail: parts.join(' ') + ' = ' + fmtAr(total),
    };
  }
}

/** Ariary : toujours un entier (pas de decimales). */
function arrondi(v: number): number {
  return Math.round(v);
}
