package com.example.parking.service;

import com.example.parking.dto.request.EntreeRequest;
import com.example.parking.dto.request.SortieRequest;
import com.example.parking.dto.response.EntreeResponse;
import com.example.parking.dto.response.MouvementResponse;
import com.example.parking.dto.response.PageResponse;
import com.example.parking.dto.response.SortieResponse;

import java.util.List;

public interface MouvementService {

    PageResponse<MouvementResponse> historique(int page, int size, String search);

    List<MouvementResponse> ouverts();

    /** Entree : place LIBRE -> OCCUPEE (+ attribution automatique si besoin). */
    EntreeResponse entrer(EntreeRequest request);

    /** Sortie : place OCCUPEE -> LIBRE + generation de la facture. */
    SortieResponse sortir(SortieRequest request);
}
