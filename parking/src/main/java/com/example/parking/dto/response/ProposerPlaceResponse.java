package com.example.parking.dto.response;

/** Proposition automatique de place (regles de priorite, projet 4, point 7). */
public record ProposerPlaceResponse(
        PlaceResponse place,
        String regle) {
}
