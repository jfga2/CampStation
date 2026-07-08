package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Entrada del catálogo global de servicios para su administración. A
 * diferencia de {@link ServiceCatalogDto}, incluye el estado de activación.
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AdminServiceCatalogDto {
    private Long id;
    private String name;
    private String description;
    private String icon;
    private boolean active;
}
