package com.example.parking.dto.request;

import com.example.parking.entity.TypeAbonnement;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/** POST /api/subscriptions */
public record CreateAbonnementRequest(
        @NotNull(message = "L'utilisateur est obligatoire") Long utilisateurId,
        @NotNull(message = "Le vehicule est obligatoire") Long vehiculeId,
        @NotNull(message = "Le type est obligatoire") TypeAbonnement type,
        @NotNull(message = "La date de debut est obligatoire") LocalDate debut,
        @NotNull(message = "La date de fin est obligatoire") LocalDate fin) {
}
