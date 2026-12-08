package com.example.parking.service.impl;

import com.example.parking.dto.request.CreatePlaceRequest;
import com.example.parking.dto.request.UpdatePlaceRequest;
import com.example.parking.dto.response.PlaceResponse;
import com.example.parking.dto.response.ProposerPlaceResponse;
import com.example.parking.entity.*;
import com.example.parking.exception.ConflictException;
import com.example.parking.exception.InvalidOperationException;
import com.example.parking.exception.ResourceNotFoundException;
import com.example.parking.mapper.PlaceMapper;
import com.example.parking.repository.PlaceRepository;
import com.example.parking.repository.ReservationRepository;
import com.example.parking.repository.UtilisateurRepository;
import com.example.parking.service.PlaceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class PlaceServiceImpl implements PlaceService {

    private final PlaceRepository placeRepository;
    private final ReservationRepository reservationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PlaceMapper placeMapper;

    @Override
    @Transactional(readOnly = true)
    public List<PlaceResponse> rechercher(String search, String zone, String type, String statut) {
        String needle = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        return placeRepository.findAll().stream()
                .filter(p -> needle.isEmpty() || p.getNumero().toLowerCase(Locale.ROOT).contains(needle))
                .filter(p -> zone == null || zone.isBlank() || p.getZone().equalsIgnoreCase(zone))
                .filter(p -> type == null || type.isBlank() || p.getType().name().equals(type))
                .filter(p -> statut == null || statut.isBlank() || p.getStatut().name().equals(statut))
                .sorted((a, b) -> a.getNumero().compareToIgnoreCase(b.getNumero()))
                .map(PlaceResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PlaceResponse> disponibles() {
        return placeRepository.findByStatut(PlaceStatut.LIBRE).stream()
                .sorted((a, b) -> a.getNumero().compareToIgnoreCase(b.getNumero()))
                .map(PlaceResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PlaceResponse getById(Long id) {
        return PlaceResponse.from(trouver(id));
    }

    @Override
    @Transactional
    public PlaceResponse creer(CreatePlaceRequest request) {
        String numero = request.numero().trim().toUpperCase();
        placeRepository.findByNumeroIgnoreCase(numero).ifPresent(p -> {
            throw new ConflictException("La place " + numero + " existe deja.");
        });
        Place place = placeMapper.toEntity(request);
        return PlaceResponse.from(placeRepository.save(place));
    }

    @Override
    @Transactional
    public PlaceResponse modifier(Long id, UpdatePlaceRequest request) {
        Place place = trouver(id);
        String numero = request.numero().trim().toUpperCase();
        placeRepository.findByNumeroIgnoreCase(numero)
                .filter(existant -> !existant.getId().equals(id))
                .ifPresent(existant -> {
                    throw new ConflictException("La place " + numero + " existe deja.");
                });
        placeMapper.update(place, request);
        return PlaceResponse.from(placeRepository.save(place));
    }

    @Override
    @Transactional
    public void supprimer(Long id) {
        Place place = trouver(id);
        if (place.getStatut() == PlaceStatut.OCCUPEE) {
            throw new InvalidOperationException("Impossible de supprimer une place occupee.");
        }
        placeRepository.delete(place);
    }

    /** Regles de priorite : le type de l'utilisateur impose la place, avec substitution. */
    private List<PlaceType> typesCompatibles(TypeUtilisateur typeUtilisateur) {
        return switch (typeUtilisateur) {
            case VIP -> List.of(PlaceType.VIP, PlaceType.STANDARD);
            case PMR -> List.of(PlaceType.PMR, PlaceType.STANDARD);
            case ABONNE -> List.of(PlaceType.ABONNE, PlaceType.STANDARD);
            case STANDARD -> List.of(PlaceType.STANDARD);
        };
    }

    @Override
    @Transactional(readOnly = true)
    public ProposerPlaceResponse proposerPlace(Long utilisateurId, LocalDateTime arrivee, LocalDateTime depart) {
        PlaceAttribution attribution = attribuerPlace(utilisateurId, arrivee, depart);
        PlaceResponse place = attribution.place() == null ? null : PlaceResponse.from(attribution.place());
        return new ProposerPlaceResponse(place, attribution.regle());
    }

    @Override
    @Transactional(readOnly = true)
    public PlaceAttribution attribuerPlace(Long utilisateurId, LocalDateTime arrivee, LocalDateTime depart) {
        Utilisateur user = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable (id " + utilisateurId + ")."));

        List<PlaceType> candidats = typesCompatibles(user.getType());
        List<Place> libres = placeRepository.findByStatut(PlaceStatut.LIBRE);

        for (int i = 0; i < candidats.size(); i++) {
            PlaceType type = candidats.get(i);
            for (Place place : libres) {
                if (place.getType() != type) {
                    continue;
                }
                boolean libre = reservationRepository
                        .findChevauchements(place.getId(), arrivee, depart)
                        .isEmpty();
                if (libre) {
                    String regle = (i == 0)
                            ? "Utilisateur " + user.getType() + " -> place " + type
                            : "Substitution : aucune place " + candidats.get(0) + " libre -> place " + type;
                    return new PlaceAttribution(place, regle);
                }
            }
        }
        return new PlaceAttribution(null, "Aucune place compatible disponible sur ce creneau.");
    }

    private Place trouver(Long id) {
        return placeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Place introuvable (id " + id + ")."));
    }
}
