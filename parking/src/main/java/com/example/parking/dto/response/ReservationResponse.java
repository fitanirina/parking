package com.example.parking.dto.response;

import com.example.parking.entity.Reservation;
import com.example.parking.entity.StatutReservation;

import java.time.LocalDateTime;

public record ReservationResponse(
        Long id,
        Long utilisateurId,
        Long vehiculeId,
        Long placeId,
        LocalDateTime arriveePrevue,
        LocalDateTime departPrevue,
        StatutReservation statut) {

    public static ReservationResponse from(Reservation r) {
        return new ReservationResponse(r.getId(), r.getUtilisateur().getId(), r.getVehicule().getId(),
                r.getPlace().getId(), r.getArriveePrevue(), r.getDepartPrevue(), r.getStatut());
    }
}
