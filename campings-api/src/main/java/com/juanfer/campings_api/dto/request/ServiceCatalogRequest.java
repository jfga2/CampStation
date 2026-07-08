package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Datos para crear o editar una entrada del catálogo global de servicios
 * desde el panel de administración.
 */
@Getter
@Setter
public class ServiceCatalogRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 255)
    private String name;

    private String description;

    @Size(max = 255)
    private String icon;

    /** Si la entrada está activa y disponible para los gestores. */
    private Boolean active;
}
