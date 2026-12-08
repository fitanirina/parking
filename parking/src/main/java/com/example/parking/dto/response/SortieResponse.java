package com.example.parking.dto.response;

/** Reponse de POST /api/parking/exits : mouvement cloture + facture generee. */
public record SortieResponse(
        MouvementResponse mouvement,
        FactureResponse facture,
        PlaceResponse place) {
}
