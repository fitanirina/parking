package com.example.parking.dto.request;

import com.example.parking.entity.TypeVehicule;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** POST /api/vehicles */
public record CreateVehiculeRequest(
        @NotBlank(message = "La plaque est obligatoire") @Size(max = 20) String plaque,
        @Size(max = 50) String marque,
        @Size(max = 50) String modele,
        @NotNull(message = "Le type est obligatoire") TypeVehicule type,
        @NotNull(message = "Le proprietaire est obligatoire") Long proprietaireId) {
}
