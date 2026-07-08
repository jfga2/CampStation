package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Entrada del catálogo global de servicios, para que el gestor elija
 * qué servicios ofrece su camping.
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ServiceCatalogDto {
    private Long id;
    private String name;
    private String description;
    private String icon;
}
