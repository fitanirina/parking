package com.example.parking.repository;

import com.example.parking.entity.Abonnement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AbonnementRepository extends JpaRepository<Abonnement, Long> {

    /** Abonnements actifs (non resilies) d'un vehicule pendant une periode. */
    List<Abonnement> findByVehiculeIdAndResilieFalseAndDebutLessThanEqualAndFinGreaterThanEqual(
            Long vehiculeId, LocalDate debut, LocalDate fin);
}
