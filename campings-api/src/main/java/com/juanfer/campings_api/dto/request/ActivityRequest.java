package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Datos para crear o editar una actividad de un camping.
 */
@Getter
@Setter
public class ActivityRequest {

    @NotBlank(message = "El título es obligatorio")
    @Size(max = 200)
    private String title;

    @NotNull(message = "La fecha de inicio es obligatoria")
    private LocalDateTime startsAt;

    private LocalDateTime endsAt;

    @Size(max = 200)
    private String location;

    private String description;

    @Size(max = 512)
    private String imageUrl;

    private Boolean requiresRegistration;

    private Boolean paid;

    private BigDecimal price;

    private Integer capacity;
}
