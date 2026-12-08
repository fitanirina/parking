package com.example.parking.service.impl;

import com.example.parking.dto.response.FactureResponse;
import com.example.parking.dto.response.OccupancyResponse;
import com.example.parking.dto.response.OccupancyResponse.ZoneOccupancy;
import com.example.parking.dto.response.RevenueResponse;
import com.example.parking.entity.Place;
import com.example.parking.entity.PlaceStatut;
import com.example.parking.repository.FactureRepository;
import com.example.parking.repository.PlaceRepository;
import com.example.parking.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
public class StatsServiceImpl implements StatsService {

    private final PlaceRepository placeRepository;
    private final FactureRepository factureRepository;

    @Override
    @Transactional(readOnly = true)
    public OccupancyResponse occupancy() {
        List<Place> places = placeRepository.findAll();
        int total = places.size();
        int libres = compter(places, PlaceStatut.LIBRE);
        int reservees = compter(places, PlaceStatut.RESERVEE);
        int occupees = compter(places, PlaceStatut.OCCUPEE);
        int horsService = compter(places, PlaceStatut.HORS_SERVICE);
        int actives = total - horsService;
        int taux = actives > 0 ? (int) Math.round(occupees * 100.0 / actives) : 0;

        Map<String, int[]> parZone = new TreeMap<>(); // zone -> [total, occupees]
        for (Place p : places) {
            if (p.getStatut() == PlaceStatut.HORS_SERVICE) {
                continue;
            }
            int[] compteurs = parZone.computeIfAbsent(p.getZone(), z -> new int[2]);
            compteurs[0]++;
            if (p.getStatut() == PlaceStatut.OCCUPEE) {
                compteurs[1]++;
            }
        }
        List<ZoneOccupancy> zones = parZone.entrySet().stream()
                .map(e -> new ZoneOccupancy(e.getKey(), e.getValue()[0], e.getValue()[1]))
                .toList();

        return new OccupancyResponse(total, libres, reservees, occupees, horsService, taux, zones);
    }

    @Override
    @Transactional(readOnly = true)
    public RevenueResponse revenue() {
        var factures = factureRepository.findAllByOrderByDateDesc();
        LocalDate jour = LocalDate.now();
        double aujourdhui = factures.stream()
                .filter(f -> f.getDate().toLocalDate().equals(jour))
                .mapToDouble(f -> f.getMontantTotal())
                .sum();
        double total = factures.stream().mapToDouble(f -> f.getMontantTotal()).sum();
        int nbDepassements = (int) factures.stream().filter(f -> f.getMontantDepassement() > 0).count();
        return new RevenueResponse(arrondi(aujourdhui), arrondi(total), factures.size(), nbDepassements);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FactureResponse> factures() {
        return factureRepository.findAllByOrderByDateDesc().stream()
                .map(FactureResponse::from)
                .toList();
    }

    private static int compter(List<Place> places, PlaceStatut statut) {
        return (int) places.stream().filter(p -> p.getStatut() == statut).count();
    }

    private static double arrondi(double v) {
        return Math.round(v * 100) / 100.0;
    }
}
