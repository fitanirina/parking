package com.example.parking.service.impl;

import com.example.parking.dto.request.EntreeRequest;
import com.example.parking.dto.request.SortieRequest;
import com.example.parking.dto.response.*;
import com.example.parking.entity.*;
import com.example.parking.exception.ConflictException;
import com.example.parking.exception.InvalidOperationException;
import com.example.parking.exception.ResourceNotFoundException;
import com.example.parking.repository.*;
import com.example.parking.service.MouvementService;
import com.example.parking.service.PlaceService;
import com.example.parking.service.TarifService;
import com.example.parking.util.TimeUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class MouvementServiceImpl implements MouvementService {

    private final MouvementRepository mouvementRepository;
    private final FactureRepository factureRepository;
    private final VehiculeRepository vehiculeRepository;
    private final PlaceRepository placeRepository;
    private final ReservationRepository reservationRepository;
    private final AbonnementRepository abonnementRepository;
    private final PlaceService placeService;
    private final TarifService tarifService;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<MouvementResponse> historique(int page, int size, String search) {
        String needle = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        Specification<Mouvement> spec = (root, query, cb) -> {
            if (needle.isEmpty()) {
                return cb.conjunction();
            }
            String like = "%" + needle + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("vehicule").get("plaque")), like),
                    cb.like(cb.lower(root.get("place").get("numero")), like));
        };

        Page<Mouvement> resultat = mouvementRepository.findAll(spec,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "entree")));
        return new PageResponse<>(
                resultat.getContent().stream().map(MouvementResponse::from).toList(),
                resultat.getTotalElements(),
                resultat.getNumber(),
                resultat.getSize());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MouvementResponse> ouverts() {
        return mouvementRepository.findBySortieIsNullOrderByEntreeAsc().stream()
                .map(MouvementResponse::from)
                .toList();
    }

    /** Entree : place LIBRE -> OCCUPEE (point 6 + attribution automatique, point 7). */
    @Override
    @Transactional
    public EntreeResponse entrer(EntreeRequest request) {
        Vehicule vehicule = vehiculeRepository.findById(request.vehiculeId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Vehicule introuvable (id " + request.vehiculeId() + ")."));

        mouvementRepository.findFirstByVehiculeIdAndSortieIsNull(vehicule.getId()).ifPresent(dejaLa -> {
            throw new ConflictException("Ce vehicule est deja dans le parking (place "
                    + dejaLa.getPlace().getNumero() + ").");
        });

        LocalDateTime maintenant = TimeUtil.maintenant();
        Place place;
        String regle = null;
        Reservation reservationLiee = null;

        if (request.placeId() != null) {
            place = placeRepository.findById(request.placeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Place introuvable."));
            if (place.getStatut() != PlaceStatut.LIBRE) {
                throw new ConflictException("La place " + place.getNumero()
                        + " n'est pas disponible (" + place.getStatut() + ").");
            }
        } else {
            // Reservation en cours pour ce vehicule ? On utilise sa place.
            List<Reservation> actives = reservationRepository.findActiveA(
                    vehicule.getId(), StatutReservation.PREVUE, maintenant);
            if (!actives.isEmpty() && actives.get(0).getPlace().getStatut() == PlaceStatut.LIBRE) {
                place = actives.get(0).getPlace();
                reservationLiee = actives.get(0);
                regle = "Reservation en cours -> place " + place.getNumero();
            } else {
                // Attribution automatique selon le type du proprietaire
                PlaceService.PlaceAttribution attribution = placeService.attribuerPlace(
                        vehicule.getProprietaire().getId(), maintenant, maintenant);
                if (attribution.place() == null) {
                    throw new ConflictException(attribution.regle());
                }
                place = attribution.place();
                regle = attribution.regle();
            }
        }

        // Transaction : mouvement + changement de statut de la place
        place.setStatut(PlaceStatut.OCCUPEE);
        placeRepository.save(place);

        Mouvement mouvement = new Mouvement();
        mouvement.setVehicule(vehicule);
        mouvement.setPlace(place);
        mouvement.setEntree(maintenant);
        if (reservationLiee == null) {
            List<Reservation> actives = reservationRepository.findActiveA(
                    vehicule.getId(), StatutReservation.PREVUE, maintenant);
            reservationLiee = actives.isEmpty() ? null : actives.get(0);
        }
        mouvement.setReservation(reservationLiee);
        mouvement = mouvementRepository.save(mouvement);

        return new EntreeResponse(MouvementResponse.from(mouvement), PlaceResponse.from(place), regle);
    }

    /** Sortie : place OCCUPEE -> LIBRE + facture (duree reelle, depassement, remise abonne). */
    @Override
    @Transactional
    public SortieResponse sortir(SortieRequest request) {
        Mouvement mouvement = mouvementRepository.findById(request.mouvementId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Mouvement introuvable (id " + request.mouvementId() + ")."));
        if (mouvement.getSortie() != null) {
            throw new InvalidOperationException("Ce mouvement est deja cloture.");
        }

        Place place = mouvement.getPlace();
        Vehicule vehicule = mouvement.getVehicule();
        LocalDateTime maintenant = TimeUtil.maintenant();
        int dureeReelle = (int) TimeUtil.minutesEntre(mouvement.getEntree(), maintenant);

        // Duree prevue : reservation liee ou reservation en cours pour ce vehicule
        Reservation reservation = mouvement.getReservation();
        if (reservation == null) {
            List<Reservation> actives = reservationRepository.findActiveA(
                    vehicule.getId(), StatutReservation.PREVUE, maintenant);
            reservation = actives.isEmpty() ? null : actives.get(0);
        }
        int dureePrevue = reservation == null
                ? 0
                : (int) TimeUtil.minutesEntre(reservation.getArriveePrevue(), reservation.getDepartPrevue());
        if (reservation != null && reservation.getStatut() == StatutReservation.PREVUE) {
            reservation.setStatut(StatutReservation.TERMINEE);
            reservationRepository.save(reservation);
        }

        // Remise abonne si un abonnement est valide aujourd'hui pour ce vehicule
        boolean abonnementValide = abonnementRepository
                .findByVehiculeIdAndResilieFalseAndDebutLessThanEqualAndFinGreaterThanEqual(
                        vehicule.getId(), LocalDate.now(), LocalDate.now())
                .stream()
                .anyMatch(AbonnementResponse::estValide);

        TarifService.ResultatTarif tarif = tarifService.calculer(
                dureePrevue, dureeReelle, place.getZone(), abonnementValide);

        // Transaction : mouvement + place + facture
        mouvement.setSortie(maintenant);
        mouvementRepository.save(mouvement);

        place.setStatut(PlaceStatut.LIBRE);
        placeRepository.save(place);

        Facture facture = new Facture();
        facture.setMouvement(mouvement);
        facture.setDate(maintenant);
        facture.setDureePrevueMin(dureePrevue);
        facture.setDureeReelleMin(dureeReelle);
        facture.setMontantBase(tarif.montantBase());
        facture.setMontantDepassement(tarif.montantDepassement());
        facture.setRemiseAbonne(tarif.remiseAbonne());
        facture.setMontantTotal(tarif.montantTotal());
        facture.setDetail(tarif.detail());
        facture = factureRepository.save(facture);

        return new SortieResponse(
                MouvementResponse.from(mouvement),
                FactureResponse.from(facture),
                PlaceResponse.from(place));
    }
}
