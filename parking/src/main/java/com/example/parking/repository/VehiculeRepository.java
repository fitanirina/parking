package com.example.parking.repository;

import com.example.parking.entity.Vehicule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VehiculeRepository extends JpaRepository<Vehicule, Long> {

    Optional<Vehicule> findByPlaqueIgnoreCase(String plaque);

    boolean existsByPlaqueIgnoreCase(String plaque);

    long countByProprietaireId(Long proprietaireId);
}
