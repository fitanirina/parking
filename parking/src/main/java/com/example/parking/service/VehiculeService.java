package com.example.parking.service;

import com.example.parking.dto.request.CreateVehiculeRequest;
import com.example.parking.dto.request.UpdateVehiculeRequest;
import com.example.parking.dto.response.VehiculeResponse;

import java.util.List;

public interface VehiculeService {

    List<VehiculeResponse> findAll();

    VehiculeResponse creer(CreateVehiculeRequest request);

    VehiculeResponse modifier(Long id, UpdateVehiculeRequest request);

    void supprimer(Long id);
}
