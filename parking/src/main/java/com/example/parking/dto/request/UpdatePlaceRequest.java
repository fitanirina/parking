package com.example.parking.dto.request;

import com.example.parking.entity.PlaceStatut;
import com.example.parking.entity.PlaceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** PUT /api/parking/spaces/{id} */
public record UpdatePlaceRequest(
        @NotBlank(message = "Le numero est obligatoire") @Size(max = 20) String numero,
        @NotBlank(message = "La zone est obligatoire") @Size(max = 10) String zone,
        @NotNull PlaceType type,
        @NotNull PlaceStatut statut) {
}
