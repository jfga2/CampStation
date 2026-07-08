package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Datos para añadir o editar un servicio ofrecido por un camping.
 * El servicio concreto se elige del catálogo global ({@code service_catalog}).
 */
@Getter
@Setter
public class CampingServiceRequest {

    @NotNull(message = "Debes elegir un servicio del catálogo")
    private Long serviceCatalogId;

    private String customDescription;

    @Size(max = 255)
    private String imageUrl;

    /** Si los campistas pueden reservar este servicio desde la app. */
    private Boolean reservableFromApp;

    /** Si el servicio está visible/activo. */
    private Boolean active;
}
