package com.example.parking.dto.response;

/** GET /api/parking/revenue */
public record RevenueResponse(
        double aujourdhui,
        double total,
        int nbFactures,
        int nbDepassements) {
}
