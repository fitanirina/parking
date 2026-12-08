package com.example.parking.service;

/** Tarification (points 8 et 9 du projet) : duree, zone, abonnement, depassements. */
public interface TarifService {

    ResultatTarif calculer(int dureePrevueMin, int dureeReelleMin, String zone, boolean abonnementValide);

    /** Montants arrondis + explication lisible du calcul. */
    record ResultatTarif(
            double montantBase,
            double montantDepassement,
            double remiseAbonne,
            double montantTotal,
            String detail) {
    }
}
