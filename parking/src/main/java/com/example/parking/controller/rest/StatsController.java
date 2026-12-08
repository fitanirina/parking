package com.example.parking.controller.rest;

import com.example.parking.dto.response.FactureResponse;
import com.example.parking.dto.response.OccupancyResponse;
import com.example.parking.dto.response.RevenueResponse;
import com.example.parking.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Statistiques : occupation et revenus (projet 4, point 10). */
@RestController
@RequestMapping("/api/parking")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    /** GET /api/parking/occupancy */
    @GetMapping("/occupancy")
    public OccupancyResponse occupancy() {
        return statsService.occupancy();
    }

    /** GET /api/parking/revenue */
    @GetMapping("/revenue")
    public RevenueResponse revenue() {
        return statsService.revenue();
    }

    /** GET /api/parking/factures */
    @GetMapping("/factures")
    public List<FactureResponse> factures() {
        return statsService.factures();
    }
}
