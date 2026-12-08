package com.example.parking.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Facture generee a la sortie (tarifs et depassements, projet 4, points 8 et 9). */
@Entity
@Table(name = "factures")
@Getter
@Setter
@NoArgsConstructor
public class Facture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "mouvement_id", nullable = false, unique = true)
    private Mouvement mouvement;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm")
    @Column(nullable = false)
    private LocalDateTime date;

    private int dureePrevueMin;

    private int dureeReelleMin;

    private double montantBase;

    private double montantDepassement;

    private double remiseAbonne;

    private double montantTotal;

    @Column(length = 500)
    private String detail;
}
