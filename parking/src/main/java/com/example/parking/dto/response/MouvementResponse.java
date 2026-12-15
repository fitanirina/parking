package com.example.parking.dto.response;

import com.example.parking.entity.Mouvement;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDateTime;

public record MouvementResponse(
        Long id,
        Long vehiculeId,
        Long placeId,
        Long reservationId,
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime entree,
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime sortie) {

    public static MouvementResponse from(Mouvement m) {
        return new MouvementResponse(m.getId(), m.getVehicule().getId(), m.getPlace().getId(),
                m.getReservation() != null ? m.getReservation().getId() : null,
                m.getEntree(), m.getSortie());
    }
}
