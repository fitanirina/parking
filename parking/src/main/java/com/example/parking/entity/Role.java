package com.example.parking.entity;

/** Rôles de Spring Security — droits différents selon le rôle. */
public enum Role {
    /** Configuration (utilisateurs, places, suppression). */
    ADMIN,
    /** Gestion métier (réservations, abonnements, véhicules). */
    MANAGER,
    /** Opérations quotidiennes (entrées / sorties). */
    OPERATOR,
    /** Consultation uniquement. */
    USER
}
