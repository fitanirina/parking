package com.example.parking.dto.response;

/** Reponse de POST /api/parking/entries : mouvement + place + regle appliquee. */
public record EntreeResponse(
        MouvementResponse mouvement,
        PlaceResponse place,
        String regle) {
}
