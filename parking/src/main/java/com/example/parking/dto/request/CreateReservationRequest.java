package com.example.parking.dto.request;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

/** POST /api/reservations */
public record CreateReservationRequest(
        @NotNull(message = "L'utilisateur est obligatoire") Long utilisateurId,
        @NotNull(message = "Le vehicule est obligatoire") Long vehiculeId,
        @NotNull(message = "La place est obligatoire") Long placeId,
        @NotNull(message = "La date d'arrivee est obligatoire") LocalDateTime arriveePrevue,
        @NotNull(message = "La date de depart est obligatoire") LocalDateTime departPrevue) {
}
