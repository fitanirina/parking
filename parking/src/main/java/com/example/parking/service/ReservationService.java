package com.example.parking.service;

import com.example.parking.dto.request.CreateReservationRequest;
import com.example.parking.dto.response.PageResponse;
import com.example.parking.dto.response.ReservationResponse;

public interface ReservationService {

    /** Liste paginee, triee, recherchee et filtree (exigence commune n°6). */
    PageResponse<ReservationResponse> rechercher(int page, int size, String sort, String search, String statut);

    ReservationResponse creer(CreateReservationRequest request);

    ReservationResponse annuler(Long id);
}
