package com.example.parking.exception;

/** Conflit (doublon, chevauchement, place occupee) -> 409 Conflict. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
