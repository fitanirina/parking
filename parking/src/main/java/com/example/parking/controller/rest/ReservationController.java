package com.example.parking.controller.rest;

import com.example.parking.dto.request.CreateReservationRequest;
import com.example.parking.dto.response.PageResponse;
import com.example.parking.dto.response.ReservationResponse;
import com.example.parking.service.ReservationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

/** API REST des reservations : /api/reservations (projet 4, point 10). */
@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    /** GET /api/reservations?page=0&size=10&sort=arriveePrevue,desc&search=&statut= */
    @GetMapping
    public PageResponse<ReservationResponse> rechercher(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String statut) {
        return reservationService.rechercher(page, Math.min(size, 100), sort, search, statut);
    }

    /** POST /api/reservations -> 201 Created (409 si chevauchement) */
    @PostMapping
    public ResponseEntity<ReservationResponse> creer(@Valid @RequestBody CreateReservationRequest request) {
        ReservationResponse reservation = reservationService.creer(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(reservation.id()).toUri();
        return ResponseEntity.created(location).body(reservation);
    }

    /** PUT /api/reservations/{id}/cancel */
    @PutMapping("/{id}/cancel")
    public ReservationResponse annuler(@PathVariable Long id) {
        return reservationService.annuler(id);
    }
}
