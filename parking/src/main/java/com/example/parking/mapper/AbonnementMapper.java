package com.example.parking.mapper;

import com.example.parking.dto.request.CreateAbonnementRequest;
import com.example.parking.entity.Abonnement;
import com.example.parking.entity.Utilisateur;
import com.example.parking.entity.Vehicule;
import org.springframework.stereotype.Component;

/** Convertit le DTO de requete en entite Abonnement. */
@Component
public class AbonnementMapper {

    public Abonnement toEntity(CreateAbonnementRequest request,
                               Utilisateur utilisateur,
                               Vehicule vehicule) {
        Abonnement abonnement = new Abonnement();
        abonnement.setUtilisateur(utilisateur);
        abonnement.setVehicule(vehicule);
        abonnement.setType(request.type());
        abonnement.setDebut(request.debut());
        abonnement.setFin(request.fin());
        abonnement.setResilie(false);
        return abonnement;
    }
}
