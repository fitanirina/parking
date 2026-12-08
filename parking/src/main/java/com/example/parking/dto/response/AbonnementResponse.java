package com.example.parking.dto.response;

import com.example.parking.entity.Abonnement;
import com.example.parking.entity.TypeAbonnement;

import java.time.LocalDate;

public record AbonnementResponse(
        Long id,
        Long utilisateurId,
        Long vehiculeId,
        TypeAbonnement type,
        LocalDate debut,
        LocalDate fin,
        boolean resilie,
        String statut) {

    public static AbonnementResponse from(Abonnement a) {
        return new AbonnementResponse(a.getId(), a.getUtilisateur().getId(), a.getVehicule().getId(),
                a.getType(), a.getDebut(), a.getFin(), a.isResilie(), calculerStatut(a));
    }

    /** Statut calcule automatiquement : RESILIE / AVENIR / ACTIF / EXPIRE. */
    public static String calculerStatut(Abonnement a) {
        if (a.isResilie()) {
            return "RESILIE";
        }
        LocalDate jour = LocalDate.now();
        if (jour.isBefore(a.getDebut())) {
            return "AVENIR";
        }
        if (jour.isAfter(a.getFin())) {
            return "EXPIRE";
        }
        return "ACTIF";
    }

    /** Un abonnement est-il valide aujourd'hui ? (utilise pour la remise de tarif) */
    public static boolean estValide(Abonnement a) {
        return "ACTIF".equals(calculerStatut(a));
    }
}
