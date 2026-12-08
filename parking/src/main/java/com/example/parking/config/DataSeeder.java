package com.example.parking.config;

import com.example.parking.entity.*;
import com.example.parking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Donnees de demonstration (meme jeu de donnees que le front Angular).
 * Execute une seule fois, si la base est vide.
 */
@Configuration
@RequiredArgsConstructor
public class DataSeeder {

    private final PlaceRepository placeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final VehiculeRepository vehiculeRepository;
    private final ReservationRepository reservationRepository;
    private final AbonnementRepository abonnementRepository;
    private final MouvementRepository mouvementRepository;
    private final FactureRepository factureRepository;

    @Bean
    public CommandLineRunner seedData() {
        return args -> {
            if (placeRepository.count() > 0) {
                return; // deja initialise
            }
            seed();
        };
    }

    private void seed() {
        LocalDateTime maintenant = LocalDateTime.now().withSecond(0).withNano(0);
        LocalDate jour = maintenant.toLocalDate();

        // ---------- Utilisateurs ----------
        Utilisateur alice = user("Alice Rakoto", "alice@example.com", "034 12 345 67", Role.ADMIN, TypeUtilisateur.VIP);
        Utilisateur benjamin = user("Benjamin Randria", "benjamin@example.com", "034 22 345 67", Role.MANAGER, TypeUtilisateur.STANDARD);
        Utilisateur chantal = user("Chantal Andry", "chantal@example.com", "034 32 345 67", Role.OPERATOR, TypeUtilisateur.ABONNE);
        Utilisateur david = user("David Hery", "david@example.com", "034 42 345 67", Role.USER, TypeUtilisateur.STANDARD);
        Utilisateur estelle = user("Estelle Niry", "estelle@example.com", "034 52 345 67", Role.USER, TypeUtilisateur.PMR);
        Utilisateur farid = user("Farid Hassan", "farid@example.com", "034 62 345 67", Role.USER, TypeUtilisateur.VIP);
        Utilisateur grace = user("Grace Ranaivo", "grace@example.com", "034 72 345 67", Role.OPERATOR, TypeUtilisateur.ABONNE);
        Utilisateur hery = user("Hery Solo", "hery@example.com", "034 82 345 67", Role.USER, TypeUtilisateur.STANDARD);

        // ---------- Vehicules ----------
        Vehicule v1 = vehicule("ABC 123", "Toyota", "Yaris", TypeVehicule.VOITURE, alice);
        Vehicule v2 = vehicule("DEF 456", "Renault", "Clio", TypeVehicule.VOITURE, benjamin);
        Vehicule v3 = vehicule("GHI 789", "Honda", "PCX", TypeVehicule.MOTO, chantal);
        Vehicule v4 = vehicule("JKL 012", "Peugeot", "208", TypeVehicule.VOITURE, david);
        Vehicule v5 = vehicule("MNO 345", "Mercedes", "Classe C", TypeVehicule.VOITURE, estelle);
        Vehicule v6 = vehicule("PQR 678", "Tesla", "Model 3", TypeVehicule.ELECTRIQUE, farid);
        Vehicule v7 = vehicule("STU 901", "Iveco", "Daily", TypeVehicule.CAMION, grace);
        Vehicule v8 = vehicule("VWX 234", "Suzuki", "Swift", TypeVehicule.VOITURE, hery);
        Vehicule v9 = vehicule("YZA 567", "Hyundai", "Kona", TypeVehicule.ELECTRIQUE, alice);
        Vehicule v10 = vehicule("BCD 890", "Kawasaki", "Z400", TypeVehicule.MOTO, benjamin);

        // ---------- Places (zone A / B / C) ----------
        place("A-01", "A", PlaceType.VIP, PlaceStatut.OCCUPEE);
        place("A-02", "A", PlaceType.VIP, PlaceStatut.LIBRE);
        Place a03 = place("A-03", "A", PlaceType.VIP, PlaceStatut.RESERVEE);
        Place a04 = place("A-04", "A", PlaceType.VIP, PlaceStatut.RESERVEE);
        place("A-05", "A", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("A-06", "A", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("A-07", "A", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("A-08", "A", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("A-09", "A", PlaceType.STANDARD, PlaceStatut.HORS_SERVICE);
        place("A-10", "A", PlaceType.PMR, PlaceStatut.LIBRE);
        place("A-11", "A", PlaceType.PMR, PlaceStatut.OCCUPEE);

        place("B-01", "B", PlaceType.ABONNE, PlaceStatut.OCCUPEE);
        place("B-02", "B", PlaceType.ABONNE, PlaceStatut.OCCUPEE);
        Place b03 = place("B-03", "B", PlaceType.ABONNE, PlaceStatut.LIBRE);
        Place b04 = place("B-04", "B", PlaceType.ABONNE, PlaceStatut.RESERVEE);
        place("B-05", "B", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("B-06", "B", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("B-07", "B", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("B-08", "B", PlaceType.STANDARD, PlaceStatut.LIBRE);

        place("C-01", "C", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("C-02", "C", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("C-03", "C", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("C-04", "C", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("C-05", "C", PlaceType.STANDARD, PlaceStatut.HORS_SERVICE);
        place("C-06", "C", PlaceType.PMR, PlaceStatut.LIBRE);

        // ---------- Reservations ----------
        reservation(farid, v6, a03, maintenant.plusHours(2), maintenant.plusHours(5), StatutReservation.PREVUE);
        reservation(david, v4, a04, jour.plusDays(1).atTime(8, 0), jour.plusDays(1).atTime(12, 0), StatutReservation.PREVUE);
        reservation(grace, v7, b04, jour.plusDays(1).atTime(0, 0), jour.plusDays(1).atTime(6, 0), StatutReservation.PREVUE);
        reservation(chantal, v3, b03, jour.minusDays(2).atTime(9, 0), jour.minusDays(2).atTime(17, 0), StatutReservation.TERMINEE);
        reservation(hery, v8, placeNumero("B-08"), jour.minusDays(1).atTime(10, 0), jour.minusDays(1).atTime(14, 0), StatutReservation.ANNULEE);

        // ---------- Abonnements ----------
        abonnement(chantal, v3, TypeAbonnement.MENSUEL, jour.minusDays(10), jour.plusDays(20), false);
        abonnement(grace, v7, TypeAbonnement.ANNUEL, jour.minusDays(100), jour.plusDays(265), false);
        abonnement(alice, v9, TypeAbonnement.HEBDOMADAIRE, jour.minusDays(2), jour.plusDays(5), false);
        abonnement(hery, v8, TypeAbonnement.JOURNALIER, jour.plusDays(1), jour.plusDays(1), false);
        abonnement(david, v4, TypeAbonnement.MENSUEL, jour.minusDays(60), jour.minusDays(30), false);

        // ---------- Mouvements ouverts (vehicules presents) ----------
        mouvement(v1, placeNumero("A-01"), maintenant.minusHours(2), null);
        mouvement(v2, placeNumero("A-05"), maintenant.minusHours(1).minusMinutes(30), null);
        mouvement(v5, placeNumero("A-06"), maintenant.minusHours(4), null);
        mouvement(v9, placeNumero("B-01"), maintenant.minusHours(3), null);
        mouvement(v3, placeNumero("B-02"), maintenant.minusHours(5), null);
        mouvement(v4, placeNumero("B-07"), maintenant.minusHours(6), null);
        mouvement(v6, placeNumero("A-11"), maintenant.minusHours(1), null);
        mouvement(v7, placeNumero("C-03"), maintenant.minusHours(7), null);

        // ---------- Mouvements termines + factures ----------
        Mouvement m9 = mouvement(v8, placeNumero("B-08"), jour.minusDays(1).atTime(9, 0), jour.minusDays(1).atTime(13, 0));
        facture(m9, 240, 240, 8.0, 0.0, 0.0, 8.0,
                "4,0 h x 2,00 EUR (zone A) = 8,00 EUR");
        Mouvement m10 = mouvement(v1, placeNumero("A-02"), jour.minusDays(2).atTime(8, 0), jour.minusDays(2).atTime(18, 0));
        facture(m10, 600, 600, 15.0, 0.0, 4.5, 10.5,
                "Forfait journalier 15,00 EUR -30 % abonne (4,50 EUR) = 10,50 EUR");
        Mouvement m11 = mouvement(v2, placeNumero("A-07"), jour.minusDays(2).atTime(14, 0), jour.minusDays(1).atTime(10, 0));
        facture(m11, 0, 1260, 15.0, 9.0, 0.0, 24.0,
                "Forfait journalier 15,00 EUR + 420 min supp. x1,5 = 9,00 EUR = 24,00 EUR");
        Mouvement m12 = mouvement(v5, placeNumero("B-05"), jour.minusDays(3).atTime(10, 0), jour.minusDays(3).atTime(16, 0));
        facture(m12, 360, 360, 9.0, 0.0, 0.0, 9.0,
                "6,0 h x 1,50 EUR (zone B) = 9,00 EUR");
        Mouvement m13 = mouvement(v6, placeNumero("A-04"), jour.minusDays(4).atTime(8, 0), jour.minusDays(4).atTime(20, 0));
        facture(m13, 720, 720, 15.0, 0.0, 4.5, 10.5,
                "Forfait journalier 15,00 EUR -30 % abonne (4,50 EUR) = 10,50 EUR");
        Mouvement m14 = mouvement(v9, placeNumero("C-05"), jour.minusDays(1).atTime(7, 0), jour.minusDays(1).atTime(9, 0));
        facture(m14, 0, 120, 2.4, 0.0, 0.0, 2.4,
                "2,0 h x 1,20 EUR (zone C) = 2,40 EUR");

    }

    // ---------- helpers ----------

    private Utilisateur user(String nom, String email, String tel, Role role, TypeUtilisateur type) {
        Utilisateur u = new Utilisateur();
        u.setNom(nom);
        u.setEmail(email);
        u.setTelephone(tel);
        u.setRole(role);
        u.setType(type);
        return utilisateurRepository.save(u);
    }

    private Vehicule vehicule(String plaque, String marque, String modele, TypeVehicule type, Utilisateur proprietaire) {
        Vehicule v = new Vehicule();
        v.setPlaque(plaque);
        v.setMarque(marque);
        v.setModele(modele);
        v.setType(type);
        v.setProprietaire(proprietaire);
        return vehiculeRepository.save(v);
    }

    private Place place(String numero, String zone, PlaceType type, PlaceStatut statut) {
        Place p = new Place();
        p.setNumero(numero);
        p.setZone(zone);
        p.setType(type);
        p.setStatut(statut);
        return placeRepository.save(p);
    }

    private Place placeNumero(String numero) {
        return placeRepository.findAll().stream()
                .filter(p -> p.getNumero().equals(numero))
                .findFirst()
                .orElseThrow();
    }

    private Reservation reservation(Utilisateur u, Vehicule v, Place p, LocalDateTime arrivee, LocalDateTime depart,
                                    StatutReservation statut) {
        Reservation r = new Reservation();
        r.setUtilisateur(u);
        r.setVehicule(v);
        r.setPlace(p);
        r.setArriveePrevue(arrivee);
        r.setDepartPrevue(depart);
        r.setStatut(statut);
        return reservationRepository.save(r);
    }

    private Abonnement abonnement(Utilisateur u, Vehicule v, TypeAbonnement type, LocalDate debut, LocalDate fin,
                                  boolean resilie) {
        Abonnement a = new Abonnement();
        a.setUtilisateur(u);
        a.setVehicule(v);
        a.setType(type);
        a.setDebut(debut);
        a.setFin(fin);
        a.setResilie(resilie);
        return abonnementRepository.save(a);
    }

    private Mouvement mouvement(Vehicule v, Place p, LocalDateTime entree, LocalDateTime sortie) {
        Mouvement m = new Mouvement();
        m.setVehicule(v);
        m.setPlace(p);
        m.setEntree(entree);
        m.setSortie(sortie);
        return mouvementRepository.save(m);
    }

    private void facture(Mouvement m, int prevue, int reelle, double base, double depassement, double remise,
                         double total, String detail) {
        Facture f = new Facture();
        f.setMouvement(m);
        f.setDate(m.getSortie() != null ? m.getSortie() : m.getEntree());
        f.setDureePrevueMin(prevue);
        f.setDureeReelleMin(reelle);
        f.setMontantBase(base);
        f.setMontantDepassement(depassement);
        f.setRemiseAbonne(remise);
        f.setMontantTotal(total);
        f.setDetail(detail);
        factureRepository.save(f);
    }
}
