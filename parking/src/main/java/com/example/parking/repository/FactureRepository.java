package com.example.parking.repository;

import com.example.parking.entity.Facture;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FactureRepository extends JpaRepository<Facture, Long> {

    List<Facture> findAllByOrderByDateDesc();

    Optional<Facture> findByMouvementId(Long mouvementId);
}
