package com.example.parking.dto.response;

import com.example.parking.entity.Reservation;
import com.example.parking.entity.StatutReservation;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDateTime;

public record ReservationResponse(
        Long id,
        Long utilisateurId,
        Long vehiculeId,
        Long placeId,
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime arriveePrevue,
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime departPrevue,
        StatutReservation statut) {

    public static ReservationResponse from(Reservation r) {
        return new ReservationResponse(r.getId(), r.getUtilisateur().getId(), r.getVehicule().getId(),
                r.getPlace().getId(), r.getArriveePrevue(), r.getDepartPrevue(), r.getStatut());
    }
}
