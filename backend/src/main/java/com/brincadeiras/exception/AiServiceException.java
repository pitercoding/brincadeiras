package com.brincadeiras.exception;

/** Thrown when the AI provider fails or returns something unusable. */
public class AiServiceException extends RuntimeException {

    public AiServiceException(String message, Throwable cause) {
        super(message, cause);
    }
}
