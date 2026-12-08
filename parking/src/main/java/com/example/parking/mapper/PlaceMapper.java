package com.example.parking.mapper;

import com.example.parking.dto.request.CreatePlaceRequest;
import com.example.parking.dto.request.UpdatePlaceRequest;
import com.example.parking.entity.Place;
import org.springframework.stereotype.Component;

/** Convertit les DTO de requete en entite Place. */
@Component
public class PlaceMapper {

    public Place toEntity(CreatePlaceRequest request) {
        Place place = new Place();
        place.setNumero(request.numero().trim().toUpperCase());
        place.setZone(request.zone().trim().toUpperCase());
        place.setType(request.type());
        place.setStatut(request.statut());
        return place;
    }

    public void update(Place place, UpdatePlaceRequest request) {
        place.setNumero(request.numero().trim().toUpperCase());
        place.setZone(request.zone().trim().toUpperCase());
        place.setType(request.type());
        place.setStatut(request.statut());
    }
}
