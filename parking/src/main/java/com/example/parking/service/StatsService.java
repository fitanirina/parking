package com.example.parking.service;

import com.example.parking.dto.response.FactureResponse;
import com.example.parking.dto.response.OccupancyResponse;
import com.example.parking.dto.response.RevenueResponse;

import java.util.List;

public interface StatsService {

    /** GET /api/parking/occupancy */
    OccupancyResponse occupancy();

    /** GET /api/parking/revenue */
    RevenueResponse revenue();

    /** GET /api/parking/factures */
    List<FactureResponse> factures();
}
