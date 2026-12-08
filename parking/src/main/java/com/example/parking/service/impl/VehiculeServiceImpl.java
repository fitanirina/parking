package com.example.parking.service.impl;

import com.example.parking.dto.request.CreateVehiculeRequest;
import com.example.parking.dto.request.UpdateVehiculeRequest;
import com.example.parking.dto.response.VehiculeResponse;
import com.example.parking.entity.Vehicule;
import com.example.parking.exception.ConflictException;
import com.example.parking.exception.InvalidOperationException;
import com.example.parking.exception.ResourceNotFoundException;
import com.example.parking.mapper.VehiculeMapper;
import com.example.parking.repository.MouvementRepository;
import com.example.parking.repository.UtilisateurRepository;
import com.example.parking.repository.VehiculeRepository;
import com.example.parking.service.VehiculeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehiculeServiceImpl implements VehiculeService {

    private final VehiculeRepository vehiculeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final MouvementRepository mouvementRepository;
    private final VehiculeMapper vehiculeMapper;

    @Override
    @Transactional(readOnly = true)
    public List<VehiculeResponse> findAll() {
        return vehiculeRepository.findAll().stream()
                .sorted((a, b) -> a.getPlaque().compareToIgnoreCase(b.getPlaque()))
                .map(VehiculeResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public VehiculeResponse creer(CreateVehiculeRequest request) {
        String plaque = request.plaque().trim().toUpperCase();
        if (vehiculeRepository.existsByPlaqueIgnoreCase(plaque)) {
            throw new ConflictException("Le vehicule " + plaque + " existe deja.");
        }
        var proprietaire = trouverUtilisateur(request.proprietaireId());
        Vehicule vehicule = vehiculeMapper.toEntity(request, proprietaire);
        return VehiculeResponse.from(vehiculeRepository.save(vehicule));
    }

    @Override
    @Transactional
    public VehiculeResponse modifier(Long id, UpdateVehiculeRequest request) {
        Vehicule vehicule = trouver(id);
        String plaque = request.plaque().trim().toUpperCase();
        if (vehiculeRepository.existsByPlaqueIgnoreCase(plaque)) {
            vehiculeRepository.findByPlaqueIgnoreCase(plaque)
                    .filter(existant -> !existant.getId().equals(id))
                    .ifPresent(existant -> {
                        throw new ConflictException("Cette plaque est deja enregistree.");
                    });
        }
        var proprietaire = trouverUtilisateur(request.proprietaireId());
        vehiculeMapper.update(vehicule, request, proprietaire);
        return VehiculeResponse.from(vehiculeRepository.save(vehicule));
    }

    @Override
    @Transactional
    public void supprimer(Long id) {
        Vehicule vehicule = trouver(id);
        if (mouvementRepository.findFirstByVehiculeIdAndSortieIsNull(id).isPresent()) {
            throw new InvalidOperationException("Ce vehicule est actuellement dans le parking.");
        }
        vehiculeRepository.delete(vehicule);
    }

    private Vehicule trouver(Long id) {
        return vehiculeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicule introuvable (id " + id + ")."));
    }

    private com.example.parking.entity.Utilisateur trouverUtilisateur(Long id) {
        return utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable (id " + id + ")."));
    }
}
