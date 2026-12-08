package com.example.parking.dto.response;

import com.example.parking.entity.Facture;

import java.time.LocalDateTime;

public record FactureResponse(
        Long id,
        Long mouvementId,
        LocalDateTime date,
        int dureePrevueMin,
        int dureeReelleMin,
        double montantBase,
        double montantDepassement,
        double remiseAbonne,
        double montantTotal,
        String detail) {

    public static FactureResponse from(Facture f) {
        return new FactureResponse(f.getId(), f.getMouvement().getId(), f.getDate(),
                f.getDureePrevueMin(), f.getDureeReelleMin(), f.getMontantBase(), f.getMontantDepassement(),
                f.getRemiseAbonne(), f.getMontantTotal(), f.getDetail());
    }
}
