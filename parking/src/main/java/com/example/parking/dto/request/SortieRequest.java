package com.example.parking.dto.request;

import jakarta.validation.constraints.NotNull;

/** POST /api/parking/exits */
public record SortieRequest(
        @NotNull(message = "Le mouvement est obligatoire") Long mouvementId) {
}
