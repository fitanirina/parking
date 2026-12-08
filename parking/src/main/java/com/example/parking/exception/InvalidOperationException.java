package com.example.parking.exception;

/** Operation impossible dans l'etat actuel -> 409 Conflict. */
public class InvalidOperationException extends RuntimeException {

    public InvalidOperationException(String message) {
        super(message);
    }
}
