package com.example.parking.service.impl;

import com.example.parking.dto.request.CreateAbonnementRequest;
import com.example.parking.dto.response.AbonnementResponse;
import com.example.parking.entity.Abonnement;
import com.example.parking.entity.Utilisateur;
import com.example.parking.entity.Vehicule;
import com.example.parking.exception.BusinessException;
import com.example.parking.exception.ConflictException;
import com.example.parking.exception.InvalidOperationException;
import com.example.parking.exception.ResourceNotFoundException;
import com.example.parking.mapper.AbonnementMapper;
import com.example.parking.repository.AbonnementRepository;
import com.example.parking.repository.UtilisateurRepository;
import com.example.parking.repository.VehiculeRepository;
import com.example.parking.service.AbonnementService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AbonnementServiceImpl implements AbonnementService {

    private final AbonnementRepository abonnementRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final VehiculeRepository vehiculeRepository;
    private final AbonnementMapper abonnementMapper;

    @Override
    @Transactional(readOnly = true)
    public List<AbonnementResponse> findAll() {
        return abonnementRepository.findAll().stream()
                .sorted((a, b) -> b.getDebut().compareTo(a.getDebut()))
                .map(AbonnementResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public AbonnementResponse creer(CreateAbonnementRequest request) {
        if (request.fin().isBefore(request.debut()) || request.fin().equals(request.debut())) {
            throw new BusinessException("La date de fin doit etre apres la date de debut.");
        }
        Utilisateur utilisateur = utilisateurRepository.findById(request.utilisateurId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable."));
        Vehicule vehicule = vehiculeRepository.findById(request.vehiculeId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicule introuvable."));

        // Un seul abonnement actif par vehicule sur une periode qui se chevauche
        boolean doublon = abonnementRepository
                .findByVehiculeIdAndResilieFalseAndDebutLessThanEqualAndFinGreaterThanEqual(
                        vehicule.getId(), request.fin(), request.debut())
                .stream()
                .anyMatch(a -> !a.getFin().isBefore(request.debut()) && !a.getDebut().isAfter(request.fin()));
        if (doublon) {
            throw new ConflictException("Un abonnement est deja en cours pour ce vehicule.");
        }

        Abonnement abonnement = abonnementMapper.toEntity(request, utilisateur, vehicule);
        return AbonnementResponse.from(abonnementRepository.save(abonnement));
    }

    @Override
    @Transactional
    public AbonnementResponse resilier(Long id) {
        Abonnement abonnement = abonnementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Abonnement introuvable (id " + id + ")."));
        if (abonnement.isResilie()) {
            throw new InvalidOperationException("Cet abonnement est deja resilie.");
        }
        abonnement.setResilie(true);
        return AbonnementResponse.from(abonnementRepository.save(abonnement));
    }
}
