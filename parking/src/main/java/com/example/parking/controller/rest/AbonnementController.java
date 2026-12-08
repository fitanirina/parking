package com.example.parking.controller.rest;

import com.example.parking.dto.request.CreateAbonnementRequest;
import com.example.parking.dto.response.AbonnementResponse;
import com.example.parking.service.AbonnementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

/** API REST des abonnements : /api/subscriptions (projet 4, point 10). */
@RestController
@RequestMapping("/api/subscriptions")
@RequiredArgsConstructor
public class AbonnementController {

    private final AbonnementService abonnementService;

    @GetMapping
    public List<AbonnementResponse> findAll() {
        return abonnementService.findAll();
    }

    /** POST /api/subscriptions -> 201 Created */
    @PostMapping
    public ResponseEntity<AbonnementResponse> creer(@Valid @RequestBody CreateAbonnementRequest request) {
        AbonnementResponse abonnement = abonnementService.creer(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(abonnement.id()).toUri();
        return ResponseEntity.created(location).body(abonnement);
    }

    /** DELETE /api/subscriptions/{id} -> resiliation */
    @DeleteMapping("/{id}")
    public AbonnementResponse resilier(@PathVariable Long id) {
        return abonnementService.resilier(id);
    }
}
