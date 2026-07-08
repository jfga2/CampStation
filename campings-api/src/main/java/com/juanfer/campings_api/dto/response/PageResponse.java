package com.juanfer.campings_api.dto.response;

import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Envoltura estable para respuestas paginadas. Se usa en lugar de exponer
 * directamente {@link org.springframework.data.domain.Page}, cuya serialización
 * por defecto no es un contrato estable en Spring Boot 3.
 *
 * @param content       elementos de la página actual
 * @param page          índice de página (base 0)
 * @param size          tamaño de página solicitado
 * @param totalElements total de elementos que cumplen el filtro
 * @param totalPages    total de páginas
 * @param first         {@code true} si es la primera página
 * @param last          {@code true} si es la última página
 */
public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last
) {
    /** Construye la respuesta a partir de una {@link Page} ya mapeada a DTOs. */
    public static <T> PageResponse<T> from(Page<T> page) {
        return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isFirst(), page.isLast());
    }

    /**
     * Construye la respuesta combinando los metadatos de paginación de una
     * {@link Page} de entidades con su contenido ya transformado a DTOs.
     */
    public static <T> PageResponse<T> of(Page<?> page, List<T> content) {
        return new PageResponse<>(content, page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isFirst(), page.isLast());
    }
}
