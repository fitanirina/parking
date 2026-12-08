package com.example.parking.dto.request;

import com.example.parking.entity.Role;
import com.example.parking.entity.TypeUtilisateur;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** POST /api/users */
public record CreateUtilisateurRequest(
        @NotBlank(message = "Le nom est obligatoire") @Size(max = 100) String nom,
        @NotBlank(message = "L'email est obligatoire") @Email(message = "Format d'email invalide") String email,
        @Size(max = 30) String telephone,
        @NotNull(message = "Le role est obligatoire") Role role,
        @NotNull(message = "Le type est obligatoire") TypeUtilisateur type) {
}
