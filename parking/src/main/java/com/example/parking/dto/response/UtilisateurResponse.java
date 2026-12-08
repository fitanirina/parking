package com.example.parking.dto.response;

import com.example.parking.entity.Role;
import com.example.parking.entity.TypeUtilisateur;
import com.example.parking.entity.Utilisateur;

public record UtilisateurResponse(
        Long id,
        String nom,
        String email,
        String telephone,
        Role role,
        TypeUtilisateur type) {

    public static UtilisateurResponse from(Utilisateur user) {
        return new UtilisateurResponse(user.getId(), user.getNom(), user.getEmail(), user.getTelephone(),
                user.getRole(), user.getType());
    }
}
