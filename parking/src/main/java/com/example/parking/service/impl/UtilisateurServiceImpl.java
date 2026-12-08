package com.example.parking.service.impl;

import com.example.parking.dto.request.CreateUtilisateurRequest;
import com.example.parking.dto.request.UpdateUtilisateurRequest;
import com.example.parking.dto.response.UtilisateurResponse;
import com.example.parking.entity.Utilisateur;
import com.example.parking.exception.ConflictException;
import com.example.parking.exception.InvalidOperationException;
import com.example.parking.exception.ResourceNotFoundException;
import com.example.parking.mapper.UtilisateurMapper;
import com.example.parking.repository.UtilisateurRepository;
import com.example.parking.repository.VehiculeRepository;
import com.example.parking.service.UtilisateurService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UtilisateurServiceImpl implements UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final VehiculeRepository vehiculeRepository;
    private final UtilisateurMapper utilisateurMapper;

    @Override
    @Transactional(readOnly = true)
    public List<UtilisateurResponse> findAll() {
        return utilisateurRepository.findAll().stream()
                .sorted((a, b) -> a.getNom().compareToIgnoreCase(b.getNom()))
                .map(UtilisateurResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public UtilisateurResponse creer(CreateUtilisateurRequest request) {
        String email = request.email().trim().toLowerCase();
        if (utilisateurRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Un utilisateur avec l'email " + email + " existe deja.");
        }
        Utilisateur user = utilisateurMapper.toEntity(request);
        return UtilisateurResponse.from(utilisateurRepository.save(user));
    }

    @Override
    @Transactional
    public UtilisateurResponse modifier(Long id, UpdateUtilisateurRequest request) {
        Utilisateur user = trouver(id);
        String email = request.email().trim().toLowerCase();
        utilisateurRepository.findByEmailIgnoreCase(email)
                .filter(existant -> !existant.getId().equals(id))
                .ifPresent(existant -> {
                    throw new ConflictException("Cet email est deja utilise.");
                });
        utilisateurMapper.update(user, request);
        return UtilisateurResponse.from(utilisateurRepository.save(user));
    }

    @Override
    @Transactional
    public void supprimer(Long id) {
        Utilisateur user = trouver(id);
        if (vehiculeRepository.countByProprietaireId(id) > 0) {
            throw new InvalidOperationException("Cet utilisateur possede des vehicules : supprimez-les d'abord.");
        }
        utilisateurRepository.delete(user);
    }

    private Utilisateur trouver(Long id) {
        return utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable (id " + id + ")."));
    }
}
