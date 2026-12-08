package com.example.parking.mapper;

import com.example.parking.dto.request.CreateVehiculeRequest;
import com.example.parking.dto.request.UpdateVehiculeRequest;
import com.example.parking.entity.Utilisateur;
import com.example.parking.entity.Vehicule;
import org.springframework.stereotype.Component;

/** Convertit les DTO de requete en entite Vehicule. */
@Component
public class VehiculeMapper {

    public Vehicule toEntity(CreateVehiculeRequest request, Utilisateur proprietaire) {
        Vehicule vehicule = new Vehicule();
        vehicule.setPlaque(request.plaque().trim().toUpperCase());
        vehicule.setMarque(request.marque());
        vehicule.setModele(request.modele());
        vehicule.setType(request.type());
        vehicule.setProprietaire(proprietaire);
        return vehicule;
    }

    public void update(Vehicule vehicule, UpdateVehiculeRequest request, Utilisateur proprietaire) {
        vehicule.setPlaque(request.plaque().trim().toUpperCase());
        vehicule.setMarque(request.marque());
        vehicule.setModele(request.modele());
        vehicule.setType(request.type());
        vehicule.setProprietaire(proprietaire);
    }
}
