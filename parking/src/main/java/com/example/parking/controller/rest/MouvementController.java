package com.example.parking.controller.rest;

import com.example.parking.dto.request.EntreeRequest;
import com.example.parking.dto.request.SortieRequest;
import com.example.parking.dto.response.*;
import com.example.parking.service.MouvementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Entrees / sorties du parking (projet 4, points 6 et 10) :
 *   POST /api/parking/entries  -> LIBRE vers OCCUPEE
 *   POST /api/parking/exits    -> OCCUPEE vers LIBRE + facture
 */
@RestController
@RequestMapping("/api/parking")
@RequiredArgsConstructor
public class MouvementController {

    private final MouvementService mouvementService;

    @PostMapping("/entries")
    public ResponseEntity<EntreeResponse> entrer(@Valid @RequestBody EntreeRequest request) {
        return ResponseEntity.status(201).body(mouvementService.entrer(request));
    }

    @PostMapping("/exits")
    public SortieResponse sortir(@Valid @RequestBody SortieRequest request) {
        return mouvementService.sortir(request);
    }

    /** GET /api/parking/movements?page=&size=&search= — historique pagine. */
    @GetMapping("/movements")
    public PageResponse<MouvementResponse> historique(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        return mouvementService.historique(page, Math.min(size, 100), search);
    }

    /** GET /api/parking/movements/open — vehicules actuellement presents. */
    @GetMapping("/movements/open")
    public List<MouvementResponse> ouverts() {
        return mouvementService.ouverts();
    }
}
