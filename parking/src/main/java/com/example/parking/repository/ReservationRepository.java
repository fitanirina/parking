package com.example.parking.repository;

import com.example.parking.entity.Reservation;
import com.example.parking.entity.StatutReservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long>, JpaSpecificationExecutor<Reservation> {

    /** Reservations qui chevauchent un creneau sur une place (gestion des conflits). */
    @Query("""
            select r from Reservation r
            where r.place.id = :placeId
              and r.statut = com.example.parking.entity.StatutReservation.PREVUE
              and r.arriveePrevue < :depart
              and r.departPrevue > :arrivee
            """)
    List<Reservation> findChevauchements(@Param("placeId") Long placeId,
                                         @Param("arrivee") LocalDateTime arrivee,
                                         @Param("depart") LocalDateTime depart);

    /** Nombre d'autres reservations actives sur une place (pour liberer la place a l'annulation). */
    long countByPlaceIdAndStatutAndIdNot(Long placeId, StatutReservation statut, Long id);

    /** Reservations actives d'un vehicule sur un creneau (pour l'entree automatique). */
    @Query("""
            select r from Reservation r
            where r.vehicule.id = :vehiculeId
              and r.statut = :statut
              and r.arriveePrevue <= :instant
              and r.departPrevue >= :instant
            """)
    List<Reservation> findActiveA(@Param("vehiculeId") Long vehiculeId,
                                  @Param("statut") StatutReservation statut,
                                  @Param("instant") LocalDateTime instant);
}
