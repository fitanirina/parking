package com.example.parking.mapper;

import com.example.parking.dto.request.CreateUtilisateurRequest;
import com.example.parking.dto.request.UpdateUtilisateurRequest;
import com.example.parking.entity.Utilisateur;
import org.springframework.stereotype.Component;

/** Convertit les DTO de requete en entite Utilisateur. */
@Component
public class UtilisateurMapper {

    public Utilisateur toEntity(CreateUtilisateurRequest request) {
        Utilisateur user = new Utilisateur();
        user.setNom(request.nom().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setTelephone(request.telephone());
        user.setRole(request.role());
        user.setType(request.type());
        return user;
    }

    public void update(Utilisateur user, UpdateUtilisateurRequest request) {
        user.setNom(request.nom().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setTelephone(request.telephone());
        user.setRole(request.role());
        user.setType(request.type());
    }
}
