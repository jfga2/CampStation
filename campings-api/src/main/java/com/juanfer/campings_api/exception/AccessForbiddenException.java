package com.juanfer.campings_api.exception;

/**
 * Se lanza cuando un usuario autenticado intenta operar sobre un recurso que
 * no le pertenece (p. ej. un gestor sobre un camping que no administra).
 * El GlobalExceptionHandler la traduce a una respuesta HTTP 403.
 */
public class AccessForbiddenException extends RuntimeException {
    public AccessForbiddenException(String message) {
        super(message);
    }
}
