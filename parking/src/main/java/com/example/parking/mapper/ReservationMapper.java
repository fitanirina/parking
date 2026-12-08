package com.example.parking.mapper;

import com.example.parking.dto.request.CreateReservationRequest;
import com.example.parking.entity.*;
import org.springframework.stereotype.Component;

/** Convertit le DTO de requete en entite Reservation (statut PREVUE par defaut). */
@Component
public class ReservationMapper {

    public Reservation toEntity(CreateReservationRequest request,
                                Utilisateur utilisateur,
                                Vehicule vehicule,
                                Place place) {
        Reservation reservation = new Reservation();
        reservation.setUtilisateur(utilisateur);
        reservation.setVehicule(vehicule);
        reservation.setPlace(place);
        reservation.setArriveePrevue(request.arriveePrevue());
        reservation.setDepartPrevue(request.departPrevue());
        reservation.setStatut(StatutReservation.PREVUE);
        return reservation;
    }
}
