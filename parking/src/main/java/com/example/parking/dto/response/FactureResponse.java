package com.example.parking.dto.response;

import com.example.parking.entity.Facture;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDateTime;

public record FactureResponse(
        Long id,
        Long mouvementId,
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime date,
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
