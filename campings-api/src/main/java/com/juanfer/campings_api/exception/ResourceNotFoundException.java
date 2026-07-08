package com.juanfer.campings_api.exception;

/**
 * Se lanza cuando un recurso solicitado no existe. El GlobalExceptionHandler
 * la traduce a una respuesta HTTP 404.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
