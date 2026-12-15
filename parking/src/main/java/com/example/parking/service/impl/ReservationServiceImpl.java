package com.example.parking.service.impl;

import com.example.parking.dto.request.CreateReservationRequest;
import com.example.parking.dto.response.PageResponse;
import com.example.parking.dto.response.ReservationResponse;
import com.example.parking.entity.*;
import com.example.parking.exception.BusinessException;
import com.example.parking.exception.ConflictException;
import com.example.parking.exception.InvalidOperationException;
import com.example.parking.exception.ResourceNotFoundException;
import com.example.parking.mapper.ReservationMapper;
import com.example.parking.repository.PlaceRepository;
import com.example.parking.repository.ReservationRepository;
import com.example.parking.repository.UtilisateurRepository;
import com.example.parking.repository.VehiculeRepository;
import com.example.parking.service.ReservationService;
import com.example.parking.util.TimeUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class ReservationServiceImpl implements ReservationService {

    private final ReservationRepository reservationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final VehiculeRepository vehiculeRepository;
    private final PlaceRepository placeRepository;
    private final ReservationMapper reservationMapper;

    /** Champs autorises pour le tri (evite les erreurs de requete). */
    private static final List<String> CHAMPS_TRI = List.of("arriveePrevue", "departPrevue", "id", "statut");

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ReservationResponse> rechercher(int page, int size, String sort, String search, String statut) {
        // Tri : "champ,asc" | "champ,desc"
        String champ = "arriveePrevue";
        Sort.Direction sens = Sort.Direction.DESC;
        if (sort != null && !sort.isBlank()) {
            String[] parties = sort.split(",");
            if (CHAMPS_TRI.contains(parties[0])) {
                champ = parties[0];
            }
            if (parties.length > 1 && "asc".equalsIgnoreCase(parties[1])) {
                sens = Sort.Direction.ASC;
            }
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by(sens, champ));

        StatutReservation statutEnum = null;
        if (statut != null && !statut.isBlank()) {
            try {
                statutEnum = StatutReservation.valueOf(statut);
            } catch (IllegalArgumentException ignore) {
                // statut inconnu : on ignore simplement le filtre
            }
        }
        // copie finale : une variable modifiee ne peut pas etre capturee par la lambda
        final StatutReservation statutFiltre = statutEnum;

        String needle = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        Specification<Reservation> spec = (root, query, cb) -> {
            List<jakarta.persistence.criteria.Predicate> preds = new ArrayList<>();
            if (statutFiltre != null) {
                preds.add(cb.equal(root.get("statut"), statutFiltre));
            }
            if (!needle.isEmpty()) {
                String like = "%" + needle + "%";
                preds.add(cb.or(
                        cb.like(cb.lower(root.get("utilisateur").get("nom")), like),
                        cb.like(cb.lower(root.get("vehicule").get("plaque")), like)));
            }
            return preds.isEmpty() ? cb.conjunction() : cb.and(preds.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };

        Page<Reservation> resultat = reservationRepository.findAll(spec, pageable);
        return new PageResponse<>(
                resultat.getContent().stream().map(ReservationResponse::from).toList(),
                resultat.getTotalElements(),
                resultat.getNumber(),
                resultat.getSize());
    }

    @Override
    @Transactional
    public ReservationResponse creer(CreateReservationRequest request) {
        if (request.departPrevue().isBefore(request.arriveePrevue())
                || request.departPrevue().isEqual(request.arriveePrevue())) {
            throw new BusinessException("La date de depart doit etre apres la date d'arrivee.");
        }

        Utilisateur utilisateur = utilisateurRepository.findById(request.utilisateurId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable."));
        Vehicule vehicule = vehiculeRepository.findById(request.vehiculeId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicule introuvable."));
        Place place = placeRepository.findById(request.placeId())
                .orElseThrow(() -> new ResourceNotFoundException("Place introuvable."));

        if (place.getStatut() == PlaceStatut.HORS_SERVICE) {
            throw new ConflictException("La place " + place.getNumero() + " est hors service.");
        }
        if (place.getStatut() == PlaceStatut.OCCUPEE) {
            throw new ConflictException("La place " + place.getNumero() + " est actuellement occupee.");
        }

        // Deux reservations incompatibles sur la meme place -> refusees (409)
        List<Reservation> conflits = reservationRepository.findChevauchements(
                place.getId(), request.arriveePrevue(), request.departPrevue());
        if (!conflits.isEmpty()) {
            Reservation autre = conflits.get(0);
            throw new ConflictException("Conflit : la place " + place.getNumero()
                    + " est deja reservee du " + TimeUtil.formatHeure(autre.getArriveePrevue())
                    + " au " + TimeUtil.formatHeure(autre.getDepartPrevue()) + ".");
        }

        Reservation reservation = reservationMapper.toEntity(request, utilisateur, vehicule, place);
        reservation = reservationRepository.save(reservation);

        // Transaction : on reserve la place en meme temps que la reservation
        if (place.getStatut() == PlaceStatut.LIBRE) {
            place.setStatut(PlaceStatut.RESERVEE);
            placeRepository.save(place);
        }
        return ReservationResponse.from(reservation);
    }

    @Override
    @Transactional
    public ReservationResponse annuler(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation introuvable (id " + id + ")."));
        if (reservation.getStatut() != StatutReservation.PREVUE) {
            throw new InvalidOperationException("Cette reservation est deja cloturee.");
        }
        reservation.setStatut(StatutReservation.ANNULEE);
        reservationRepository.save(reservation);

        // Si plus aucune reservation active sur la place -> elle redevient libre
        Place place = reservation.getPlace();
        if (place.getStatut() == PlaceStatut.RESERVEE
                && reservationRepository.countByPlaceIdAndStatutAndIdNot(place.getId(), StatutReservation.PREVUE, id) == 0) {
            place.setStatut(PlaceStatut.LIBRE);
            placeRepository.save(place);
        }
        return ReservationResponse.from(reservation);
    }
}
