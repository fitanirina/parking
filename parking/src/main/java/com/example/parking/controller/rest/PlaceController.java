package com.example.parking.controller.rest;

import com.example.parking.dto.request.CreatePlaceRequest;
import com.example.parking.dto.request.UpdatePlaceRequest;
import com.example.parking.dto.response.PlaceResponse;
import com.example.parking.dto.response.ProposerPlaceResponse;
import com.example.parking.service.PlaceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.time.LocalDateTime;
import java.util.List;

/** API REST des places : POST/GET /api/parking/spaces (projet 4, point 10). */
@RestController
@RequestMapping("/api/parking/spaces")
@RequiredArgsConstructor
public class PlaceController {

    private final PlaceService placeService;

    /** GET /api/parking/spaces?search=&zone=&type=&statut= */
    @GetMapping
    public List<PlaceResponse> rechercher(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String zone,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String statut) {
        return placeService.rechercher(search, zone, type, statut);
    }

    /** GET /api/parking/spaces/available */
    @GetMapping("/available")
    public List<PlaceResponse> disponibles() {
        return placeService.disponibles();
    }

    /** GET /api/parking/spaces/proposer — attribution automatique (point 7). */
    @GetMapping("/proposer")
    public ProposerPlaceResponse proposer(
            @RequestParam Long utilisateurId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime arrivee,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime depart) {
        return placeService.proposerPlace(utilisateurId, arrivee, depart);
    }

    @GetMapping("/{id}")
    public PlaceResponse getById(@PathVariable Long id) {
        return placeService.getById(id);
    }

    /** POST /api/parking/spaces -> 201 Created + Location */
    @PostMapping
    public ResponseEntity<PlaceResponse> creer(@Valid @RequestBody CreatePlaceRequest request) {
        PlaceResponse place = placeService.creer(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(place.id()).toUri();
        return ResponseEntity.created(location).body(place);
    }

    @PutMapping("/{id}")
    public PlaceResponse modifier(@PathVariable Long id, @Valid @RequestBody UpdatePlaceRequest request) {
        return placeService.modifier(id, request);
    }

    /** DELETE -> 204 No Content */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        placeService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
