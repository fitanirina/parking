package com.example.parking.controller.rest;

import com.example.parking.dto.request.CreateVehiculeRequest;
import com.example.parking.dto.request.UpdateVehiculeRequest;
import com.example.parking.dto.response.VehiculeResponse;
import com.example.parking.service.VehiculeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

/** API REST des vehicules : /api/vehicles */
@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehiculeController {

    private final VehiculeService vehiculeService;

    @GetMapping
    public List<VehiculeResponse> findAll() {
        return vehiculeService.findAll();
    }

    @PostMapping
    public ResponseEntity<VehiculeResponse> creer(@Valid @RequestBody CreateVehiculeRequest request) {
        VehiculeResponse vehicule = vehiculeService.creer(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(vehicule.id()).toUri();
        return ResponseEntity.created(location).body(vehicule);
    }

    @PutMapping("/{id}")
    public VehiculeResponse modifier(@PathVariable Long id, @Valid @RequestBody UpdateVehiculeRequest request) {
        return vehiculeService.modifier(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        vehiculeService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
