package com.example.parking.util;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/** Petits utilitaires de dates (heures locales sans secondes). */
public final class TimeUtil {

    public static final DateTimeFormatter DATE_HEURE = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");
    public static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private TimeUtil() {
    }

    /** Heure courante arrondie a la minute, sans secondes : "2026-12-08T14:00". */
    public static LocalDateTime maintenant() {
        return LocalDateTime.now().withSecond(0).withNano(0);
    }

    /** Difference en minutes entre deux dates. */
    public static long minutesEntre(LocalDateTime debut, LocalDateTime fin) {
        if (debut == null || fin == null) {
            return 0;
        }
        return Math.max(0, Duration.between(debut, fin).toMinutes());
    }

    /** Formate une date heure au format attendu par le front : "2026-12-08T14:00". */
    public static String formatHeure(LocalDateTime date) {
        return date == null ? null : DATE_HEURE.format(date);
    }

    /** Formate une date au format "2026-12-08". */
    public static String formatJour(LocalDate date) {
        return date == null ? null : DATE.format(date);
    }
}
