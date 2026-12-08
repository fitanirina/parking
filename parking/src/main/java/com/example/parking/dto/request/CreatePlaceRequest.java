package com.example.parking.dto.request;

import com.example.parking.entity.PlaceStatut;
import com.example.parking.entity.PlaceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** POST /api/parking/spaces */
public record CreatePlaceRequest(
        @NotBlank(message = "Le numero est obligatoire") @Size(max = 20) String numero,
        @NotBlank(message = "La zone est obligatoire") @Size(max = 10) String zone,
        @NotNull(message = "Le type est obligatoire") PlaceType type,
        @NotNull(message = "Le statut est obligatoire") PlaceStatut statut) {
}
