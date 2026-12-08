package com.example.parking.repository;

import com.example.parking.entity.Place;
import com.example.parking.entity.PlaceStatut;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlaceRepository extends JpaRepository<Place, Long> {

    Optional<Place> findByNumeroIgnoreCase(String numero);

    List<Place> findByStatut(PlaceStatut statut);

    /** Places non hors service, tries par numero (pour le plan). */
    List<Place> findByStatutNotOrderByNumeroAsc(PlaceStatut statut);
}
