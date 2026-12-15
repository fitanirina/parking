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
 * Contexte Madagascar : ariary (Ar), noms et vehicules locaux.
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

        // ---------- Utilisateurs (donnees de demonstration) ----------
        Utilisateur andry = user("Andry Rakoto", "andry.rakoto@parking.mg", "+261 34 12 345 67", Role.ADMIN, TypeUtilisateur.VIP);
        Utilisateur heryR = user("Hery Randria", "hery.randria@parking.mg", "+261 32 45 678 90", Role.MANAGER, TypeUtilisateur.STANDARD);
        Utilisateur mialy = user("Mialy Rasoanaivo", "mialy.rasoanaivo@parking.mg", "+261 33 21 456 78", Role.OPERATOR, TypeUtilisateur.ABONNE);
        Utilisateur fara = user("Fara Rakotomalala", "fara.rakotomalala@parking.mg", "+261 34 98 765 43", Role.USER, TypeUtilisateur.STANDARD);
        Utilisateur tiana = user("Tiana Andrianina", "tiana.andrianina@parking.mg", "+261 32 11 22 33", Role.USER, TypeUtilisateur.PMR);
        Utilisateur njaka = user("Njaka Rabe", "njaka.rabe@parking.mg", "+261 33 66 77 88", Role.USER, TypeUtilisateur.VIP);
        Utilisateur fanja = user("Fanja Ranaivo", "fanja.ranaivo@parking.mg", "+261 34 55 44 33", Role.OPERATOR, TypeUtilisateur.ABONNE);
        Utilisateur rado = user("Rado Rakotoarisoa", "rado.rakotoarisoa@parking.mg", "+261 32 70 80 90", Role.USER, TypeUtilisateur.STANDARD);

        // ---------- Vehicules (parc rencontre a Madagascar, plaques de demonstration) ----------
        Vehicule v1 = vehicule("1234 AB", "Toyota", "Corolla", TypeVehicule.BERLINE, andry);
        Vehicule v2 = vehicule("5678 TK", "Toyota", "Hilux", TypeVehicule.PICKUP, heryR);
        Vehicule v3 = vehicule("9012 MN", "Honda", "PCX", TypeVehicule.MOTO, mialy);
        Vehicule v4 = vehicule("3456 BC", "Peugeot", "206", TypeVehicule.CITADINE, fara);
        Vehicule v5 = vehicule("7890 RJ", "Toyota", "Land Cruiser", TypeVehicule.SUV, tiana);
        Vehicule v6 = vehicule("2345 PS", "Nissan", "Patrol", TypeVehicule.SUV, njaka);
        Vehicule v7 = vehicule("6789 LA", "Isuzu", "NNR", TypeVehicule.CAMION, fanja);
        Vehicule v8 = vehicule("4512 HT", "Suzuki", "Swift", TypeVehicule.CITADINE, rado);
        Vehicule v9 = vehicule("8123 NK", "Toyota", "RAV4", TypeVehicule.SUV, andry);
        Vehicule v10 = vehicule("1987 ZB", "Yamaha", "XMAX", TypeVehicule.MOTO, heryR);
        Vehicule v11 = vehicule("3690 QM", "Hyundai", "Tucson", TypeVehicule.SUV, fara);
        Vehicule v12 = vehicule("5021 WD", "Nissan", "Navara", TypeVehicule.PICKUP, fanja);
        Vehicule v13 = vehicule("7402 JR", "Renault", "Duster", TypeVehicule.SUV, mialy);
        Vehicule v14 = vehicule("6014 TR", "Toyota", "Hiace", TypeVehicule.UTILITAIRE, rado);
        Vehicule v15 = vehicule("9250 HL", "Mitsubishi", "L200", TypeVehicule.PICKUP, njaka);
        Vehicule v16 = vehicule("4803 VF", "Honda", "CR-V", TypeVehicule.SUV, tiana);

        // ---------- Places : 5 zones (A Standard, B VIP, C Abonnes, D Prioritaire, E Deux-roues) ----------
        place("A-01", "A", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("A-02", "A", PlaceType.STANDARD, PlaceStatut.LIBRE);
        Place a03 = place("A-03", "A", PlaceType.STANDARD, PlaceStatut.RESERVEE);
        Place a04 = place("A-04", "A", PlaceType.STANDARD, PlaceStatut.RESERVEE);
        place("A-05", "A", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("A-06", "A", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("A-07", "A", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("A-08", "A", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("A-09", "A", PlaceType.STANDARD, PlaceStatut.HORS_SERVICE);
        place("A-10", "A", PlaceType.PMR, PlaceStatut.LIBRE);
        place("A-11", "A", PlaceType.PMR, PlaceStatut.OCCUPEE);

        place("B-01", "B", PlaceType.VIP, PlaceStatut.OCCUPEE);
        place("B-02", "B", PlaceType.VIP, PlaceStatut.OCCUPEE);
        Place b03 = place("B-03", "B", PlaceType.VIP, PlaceStatut.LIBRE);
        Place b04 = place("B-04", "B", PlaceType.VIP, PlaceStatut.RESERVEE);
        place("B-05", "B", PlaceType.VIP, PlaceStatut.LIBRE);
        place("B-06", "B", PlaceType.VIP, PlaceStatut.LIBRE);
        place("B-07", "B", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("B-08", "B", PlaceType.STANDARD, PlaceStatut.LIBRE);

        place("C-01", "C", PlaceType.ABONNE, PlaceStatut.LIBRE);
        place("C-02", "C", PlaceType.ABONNE, PlaceStatut.LIBRE);
        place("C-03", "C", PlaceType.ABONNE, PlaceStatut.OCCUPEE);
        place("C-04", "C", PlaceType.ABONNE, PlaceStatut.LIBRE);
        place("C-05", "C", PlaceType.STANDARD, PlaceStatut.HORS_SERVICE);
        place("C-06", "C", PlaceType.PMR, PlaceStatut.LIBRE);

        place("D-01", "D", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("D-02", "D", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("D-03", "D", PlaceType.ELECTRIQUE, PlaceStatut.RESERVEE);
        place("D-04", "D", PlaceType.ELECTRIQUE, PlaceStatut.LIBRE);

        place("E-01", "E", PlaceType.STANDARD, PlaceStatut.OCCUPEE);
        place("E-02", "E", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("E-03", "E", PlaceType.STANDARD, PlaceStatut.LIBRE);
        place("E-04", "E", PlaceType.STANDARD, PlaceStatut.RESERVEE);
        place("E-05", "E", PlaceType.STANDARD, PlaceStatut.HORS_SERVICE);
        place("E-06", "E", PlaceType.STANDARD, PlaceStatut.LIBRE);

        // ---------- Reservations ----------
        reservation(njaka, v6, a03, maintenant.plusHours(2), maintenant.plusHours(5), StatutReservation.PREVUE);
        reservation(fara, v4, a04, jour.plusDays(1).atTime(8, 0), jour.plusDays(1).atTime(12, 0), StatutReservation.PREVUE);
        reservation(fanja, v7, b04, jour.plusDays(1).atTime(0, 0), jour.plusDays(1).atTime(6, 0), StatutReservation.PREVUE);
        reservation(mialy, v3, b03, jour.minusDays(2).atTime(9, 0), jour.minusDays(2).atTime(17, 0), StatutReservation.TERMINEE);
        reservation(rado, v8, placeNumero("B-08"), jour.minusDays(1).atTime(10, 0), jour.minusDays(1).atTime(14, 0), StatutReservation.ANNULEE);

        // ---------- Abonnements ----------
        abonnement(mialy, v3, TypeAbonnement.MENSUEL, jour.minusDays(10), jour.plusDays(20), false);
        abonnement(fanja, v7, TypeAbonnement.ANNUEL, jour.minusDays(100), jour.plusDays(265), false);
        abonnement(andry, v9, TypeAbonnement.HEBDOMADAIRE, jour.minusDays(2), jour.plusDays(5), false);
        abonnement(rado, v8, TypeAbonnement.JOURNALIER, jour.plusDays(1), jour.plusDays(1), false);
        abonnement(fara, v4, TypeAbonnement.MENSUEL, jour.minusDays(60), jour.minusDays(30), false);

        // ---------- Mouvements ouverts (vehicules presents) ----------
        mouvement(v1, placeNumero("A-01"), maintenant.minusHours(2), null);
        mouvement(v2, placeNumero("A-05"), maintenant.minusHours(1).minusMinutes(30), null);
        mouvement(v6, placeNumero("A-06"), maintenant.minusHours(4), null);
        mouvement(v9, placeNumero("B-01"), maintenant.minusHours(3), null);
        mouvement(v3, placeNumero("B-02"), maintenant.minusHours(5), null);
        mouvement(v4, placeNumero("B-07"), maintenant.minusHours(6), null);
        mouvement(v5, placeNumero("A-11"), maintenant.minusHours(1), null); // place PMR : vehicule d'un client PMR
        mouvement(v7, placeNumero("C-03"), maintenant.minusHours(7), null);

        // ---------- Mouvements termines + factures (montants en ariary) ----------
        Mouvement m9 = mouvement(v8, placeNumero("B-08"), jour.minusDays(1).atTime(9, 0), jour.minusDays(1).atTime(13, 0));
        facture(m9, 240, 240, 8000.0, 0.0, 0.0, 8000.0,
                "4,0 h x 2 000 Ar (zone A) = 8 000 Ar");
        Mouvement m10 = mouvement(v1, placeNumero("A-02"), jour.minusDays(2).atTime(8, 0), jour.minusDays(2).atTime(18, 0));
        facture(m10, 600, 600, 8000.0, 0.0, 2400.0, 5600.0,
                "10,0 h x 2 000 Ar (zone A) = 20 000 Ar, plafonne au forfait journalier 8 000 Ar -30 % abonne (2 400 Ar) = 5 600 Ar");
        Mouvement m11 = mouvement(v2, placeNumero("A-07"), jour.minusDays(2).atTime(14, 0), jour.minusDays(1).atTime(10, 0));
        facture(m11, 600, 1260, 8000.0, 33000.0, 0.0, 41000.0,
                "10,0 h x 2 000 Ar (zone A) = 20 000 Ar, plafonne au forfait journalier 8 000 Ar + 660 min supp. x1,5 = 33 000 Ar = 41 000 Ar");
        Mouvement m12 = mouvement(v5, placeNumero("B-05"), jour.minusDays(3).atTime(10, 0), jour.minusDays(3).atTime(16, 0));
        facture(m12, 360, 360, 9000.0, 0.0, 0.0, 9000.0,
                "6,0 h x 1 500 Ar (zone B) = 9 000 Ar");
        Mouvement m13 = mouvement(v6, placeNumero("A-04"), jour.minusDays(4).atTime(8, 0), jour.minusDays(4).atTime(20, 0));
        facture(m13, 720, 720, 8000.0, 0.0, 2400.0, 5600.0,
                "12,0 h x 2 000 Ar (zone A) = 24 000 Ar, plafonne au forfait journalier 8 000 Ar -30 % abonne (2 400 Ar) = 5 600 Ar");
        Mouvement m14 = mouvement(v9, placeNumero("C-05"), jour.minusDays(1).atTime(7, 0), jour.minusDays(1).atTime(9, 0));
        facture(m14, 0, 120, 2000.0, 0.0, 0.0, 2000.0,
                "2,0 h x 1 000 Ar (zone C) = 2 000 Ar");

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

    private void facture(Mouvement m, int dureePrevue, int dureeReelle, double base, double depassement,
                         double remise, double total, String detail) {
        Facture f = new Facture();
        f.setMouvement(m);
        f.setDate(m.getSortie());
        f.setDureePrevueMin(dureePrevue);
        f.setDureeReelleMin(dureeReelle);
        f.setMontantBase(base);
        f.setMontantDepassement(depassement);
        f.setRemiseAbonne(remise);
        f.setMontantTotal(total);
        f.setDetail(detail);
        factureRepository.save(f);
    }
}
