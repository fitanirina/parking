package com.example.parking.service;

import com.example.parking.dto.request.CreateUtilisateurRequest;
import com.example.parking.dto.request.UpdateUtilisateurRequest;
import com.example.parking.dto.response.UtilisateurResponse;

import java.util.List;

public interface UtilisateurService {

    List<UtilisateurResponse> findAll();

    UtilisateurResponse creer(CreateUtilisateurRequest request);

    UtilisateurResponse modifier(Long id, UpdateUtilisateurRequest request);

    void supprimer(Long id);
}
