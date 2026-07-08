package com.juanfer.campings_api.dto.request;

import com.juanfer.campings_api.model.enums.CampingType;

import java.math.BigDecimal;
import java.util.List;

/**
 * Criterios de filtrado del catálogo público de campings. Todos los campos son
 * opcionales; los nulos/vacíos no aplican restricción.
 *
 * @param q        texto libre (busca en nombre, ciudad y provincia)
 * @param province provincia exacta
 * @param city     ciudad exacta
 * @param type     tipo de camping (BEACH, MOUNTAIN, …)
 * @param category categoría exacta (estrellas, 1–5)
 * @param minPrice precio mínimo: el camping debe tener algún alojamiento desde este precio
 * @param maxPrice precio máximo: el camping debe tener algún alojamiento hasta este precio
 * @param services lista de servicios que el camping debe ofrecer TODOS (por nombre del catálogo)
 */
public record CampingFilter(
        String q,
        String province,
        String city,
        CampingType type,
        Integer category,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        List<String> services
) {
}
