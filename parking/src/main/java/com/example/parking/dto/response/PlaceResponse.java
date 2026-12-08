package com.example.parking.dto.response;

import com.example.parking.entity.Place;
import com.example.parking.entity.PlaceStatut;
import com.example.parking.entity.PlaceType;

/** Reponse JSON aux champs exactement identiques au modele Angular Place. */
public record PlaceResponse(
        Long id,
        String numero,
        String zone,
        PlaceType type,
        PlaceStatut statut) {

    public static PlaceResponse from(Place place) {
        return new PlaceResponse(place.getId(), place.getNumero(), place.getZone(), place.getType(), place.getStatut());
    }
}
