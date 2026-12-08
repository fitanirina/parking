package com.example.parking.exception;

/** Erreur metier / validation metier -> 400 Bad Request. */
public class BusinessException extends RuntimeException {

    public BusinessException(String message) {
        super(message);
    }
}
