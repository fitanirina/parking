package com.example.parking.service;

import com.example.parking.dto.request.CreateAbonnementRequest;
import com.example.parking.dto.response.AbonnementResponse;

import java.util.List;

public interface AbonnementService {

    List<AbonnementResponse> findAll();

    AbonnementResponse creer(CreateAbonnementRequest request);

    AbonnementResponse resilier(Long id);
}
