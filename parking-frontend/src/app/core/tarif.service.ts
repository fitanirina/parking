// ============================================================
// Tarification (exigences 8 et 9) — tout le calcul au même endroit
// ============================================================
import { Injectable } from '@angular/core';
import { TypeUtilisateur } from './models';

/** Tarif horaire par zone (en euros). */
export const TARIFS_HORAIRE: Record<string, number> = {
  A: 2.0, // zone principale
  B: 1.5,
  C: 1.2,
};

export const TARIF_MINIMUM = 2.0; // montant minimum d'une sortie
export const FORFAIT_JOURNALIER = 15.0; // plafond par journée de stationnement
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
    parts.push(`${(dureeNormale / 60).toFixed(1).replace('.', ',')} h × ${tarifHoraire.toFixed(2).replace('.', ',')} € (zone ${input.zone})`);

    // 2. forfait journalier : on ne dépasse jamais 15 € par journée
    if (base > FORFAIT_JOURNALIER) {
      base = FORFAIT_JOURNALIER;
      parts.push(`plafonné au forfait journalier ${FORFAIT_JOURNALIER.toFixed(2).replace('.', ',')} €`);
    }

    // 3. heures supplémentaires (dépassement de l'horaire prévu) : majorées
    const heuresSup = dureePrevue > 0 ? Math.max(0, dureeReelle - dureePrevue) : 0;
    const depassement = (heuresSup / 60) * tarifHoraire * MAJORATION_DEPASSEMENT;
    if (heuresSup > 0) {
      parts.push(
        `+ ${heuresSup} min supp. × ${MAJORATION_DEPASSEMENT} = ${depassement.toFixed(2).replace('.', ',')} €`,
      );
    }

    let total = base + depassement;

    // 4. remise abonné (-30 %)
    let remise = 0;
    if (input.abonnementValide && total > 0) {
      remise = total * REMISE_ABONNE;
      total -= remise;
      parts.push(`− 30 % abonné (${remise.toFixed(2).replace('.', ',')} €)`);
    }

    // 5. tarif minimum
    if (total > 0 && total < TARIF_MINIMUM) {
      total = TARIF_MINIMUM;
      parts.push(`tarif minimum ${TARIF_MINIMUM.toFixed(2).replace('.', ',')} €`);
    }

    return {
      montantBase: arrondi(base),
      montantDepassement: arrondi(depassement),
      remiseAbonne: arrondi(remise),
      montantTotal: arrondi(total),
      detail: parts.join(' ') + ' = ' + total.toFixed(2).replace('.', ',') + ' €',
    };
  }
}

function arrondi(v: number): number {
  return Math.round(v * 100) / 100;
}
