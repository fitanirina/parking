package com.example.parking.service;

import com.example.parking.dto.request.CreatePlaceRequest;
import com.example.parking.dto.request.UpdatePlaceRequest;
import com.example.parking.dto.response.PlaceResponse;
import com.example.parking.dto.response.ProposerPlaceResponse;
import com.example.parking.entity.Place;

import java.time.LocalDateTime;
import java.util.List;

public interface PlaceService {

    List<PlaceResponse> rechercher(String search, String zone, String type, String statut);

    List<PlaceResponse> disponibles();

    PlaceResponse getById(Long id);

    PlaceResponse creer(CreatePlaceRequest request);

    PlaceResponse modifier(Long id, UpdatePlaceRequest request);

    void supprimer(Long id);

    /** Proposition automatique de place (regles de priorite, point 7). */
    ProposerPlaceResponse proposerPlace(Long utilisateurId, LocalDateTime arrivee, LocalDateTime depart);

    /** Meme logique, mais retourne l'entite (utilisee par les entrees de vehicules). */
    PlaceAttribution attribuerPlace(Long utilisateurId, LocalDateTime arrivee, LocalDateTime depart);

    record PlaceAttribution(Place place, String regle) {
    }
}
