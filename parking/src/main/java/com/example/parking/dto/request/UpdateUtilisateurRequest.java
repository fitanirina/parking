package com.example.parking.dto.request;

import com.example.parking.entity.Role;
import com.example.parking.entity.TypeUtilisateur;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** PUT /api/users/{id} */
public record UpdateUtilisateurRequest(
        @NotBlank(message = "Le nom est obligatoire") @Size(max = 100) String nom,
        @NotBlank(message = "L'email est obligatoire") @Email(message = "Format d'email invalide") String email,
        @Size(max = 30) String telephone,
        @NotNull Role role,
        @NotNull TypeUtilisateur type) {
}
