package com.example.parking.service.impl;

import com.example.parking.service.TarifService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Tarification (points 8 et 9) — exactement les memes regles que le front :
 *  1. duree normale au tarif de la zone ;
 *  2. plafonnee au forfait journalier (15 €) ;
 *  3. heures supplementaires majorées (x1,5) ;
 *  4. remise abonne -30 % ;
 *  5. tarif minimum 2 €.
 */
@Service
public class TarifServiceImpl implements TarifService {

    public static final Map<String, Double> TARIFS_HORAIRE = Map.of(
            "A", 2.00,
            "B", 1.50,
            "C", 1.20);

    public static final double TARIF_MINIMUM = 2.00;
    public static final double FORFAIT_JOURNALIER = 15.00;
    public static final double REMISE_ABONNE = 0.30;
    public static final double MAJORATION_DEPASSEMENT = 1.5;

    @Override
    public ResultatTarif calculer(int dureePrevueMin, int dureeReelleMin, String zone, boolean abonnementValide) {
        double tarifHoraire = TARIFS_HORAIRE.getOrDefault(zone, 1.20);
        int dureePrevue = Math.max(0, dureePrevueMin);
        int dureeReelle = Math.max(0, dureeReelleMin);
        List<String> parts = new ArrayList<>();

        // 1. duree normale : min(reelle, prevue) — ou toute la duree si pas de reservation
        int dureeNormale = dureePrevue > 0 ? Math.min(dureeReelle, dureePrevue) : dureeReelle;
        double base = (dureeNormale / 60.0) * tarifHoraire;
        parts.add(String.format(Locale.FRANCE, "%.1f h x %s EUR (zone %s)",
                dureeNormale / 60.0, euros(tarifHoraire), zone));

        // 2. forfait journalier
        if (base > FORFAIT_JOURNALIER) {
            base = FORFAIT_JOURNALIER;
            parts.add("plafonne au forfait journalier " + euros(FORFAIT_JOURNALIER) + " EUR");
        }

        // 3. depassement : heures supplementaires majorées
        int heuresSup = dureePrevue > 0 ? Math.max(0, dureeReelle - dureePrevue) : 0;
        double depassement = (heuresSup / 60.0) * tarifHoraire * MAJORATION_DEPASSEMENT;
        if (heuresSup > 0) {
            parts.add(heuresSup + " min supp. x1,5 = " + euros(depassement) + " EUR");
        }

        double total = base + depassement;

        // 4. remise abonne
        double remise = 0;
        if (abonnementValide && total > 0) {
            remise = arrondi(total * REMISE_ABONNE);
            total -= remise;
            parts.add("-30 % abonne (" + euros(remise) + " EUR)");
        }

        // 5. tarif minimum
        if (total > 0 && total < TARIF_MINIMUM) {
            total = TARIF_MINIMUM;
            parts.add("tarif minimum " + euros(TARIF_MINIMUM) + " EUR");
        }

        total = arrondi(total);
        String detail = String.join(" ", parts) + " = " + euros(total) + " EUR";
        return new ResultatTarif(arrondi(base), arrondi(depassement), remise, total, detail);
    }

    private static double arrondi(double v) {
        return Math.round(v * 100) / 100.0;
    }

    /** "2.5" -> "2,50" (virgule decimale comme attendu par l'interface). */
    private static String euros(double v) {
        return String.format(Locale.FRANCE, "%.2f", v);
    }
}
