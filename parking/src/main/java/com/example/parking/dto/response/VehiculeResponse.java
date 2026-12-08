package com.example.parking.dto.response;

import com.example.parking.entity.TypeVehicule;
import com.example.parking.entity.Vehicule;

public record VehiculeResponse(
        Long id,
        String plaque,
        String marque,
        String modele,
        TypeVehicule type,
        Long proprietaireId) {

    public static VehiculeResponse from(Vehicule vehicule) {
        return new VehiculeResponse(vehicule.getId(), vehicule.getPlaque(), vehicule.getMarque(),
                vehicule.getModele(), vehicule.getType(), vehicule.getProprietaire().getId());
    }
}
