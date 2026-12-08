package com.example.parking.dto.response;

import java.util.List;

/** GET /api/parking/occupancy */
public record OccupancyResponse(
        int total,
        int libres,
        int reservees,
        int occupees,
        int horsService,
        int tauxOccupation,
        List<ZoneOccupancy> parZone) {

    public record ZoneOccupancy(String zone, int total, int occupees) {
    }
}
