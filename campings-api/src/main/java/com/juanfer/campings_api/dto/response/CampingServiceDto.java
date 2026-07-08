package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Servicio concreto ofrecido por un camping, en su vista de gestión.
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CampingServiceDto {
    private Long id;
    private Long serviceCatalogId;
    private String name;
    private String icon;
    private String customDescription;
    private String imageUrl;
    private boolean reservableFromApp;
    private boolean active;
}
