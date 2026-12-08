package com.example.parking.dto.request;

import jakarta.validation.constraints.NotNull;

/** POST /api/parking/entries — placeId absent = attribution automatique. */
public record EntreeRequest(
        @NotNull(message = "Le vehicule est obligatoire") Long vehiculeId,
        Long placeId) {
}
