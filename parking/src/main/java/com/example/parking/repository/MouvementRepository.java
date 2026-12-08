package com.example.parking.repository;

import com.example.parking.entity.Mouvement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface MouvementRepository extends JpaRepository<Mouvement, Long>, JpaSpecificationExecutor<Mouvement> {

    /** Vehicules actuellement dans le parking (sans date de sortie). */
    List<Mouvement> findBySortieIsNullOrderByEntreeAsc();

    /** Mouvement ouvert d'un vehicule (deja dans le parking). */
    Optional<Mouvement> findFirstByVehiculeIdAndSortieIsNull(Long vehiculeId);
}
