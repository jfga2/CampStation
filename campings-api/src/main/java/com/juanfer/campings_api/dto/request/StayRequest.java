package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDate;

/**
 * Datos que envía un campista para reservar una estancia en un camping.
 * La validación cruzada de fechas (salida posterior a entrada) se realiza
 * en {@code StayService} porque depende de dos campos a la vez.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StayRequest {

    @NotNull(message = "El camping es obligatorio")
    private Long campingId;

    @NotNull(message = "El tipo de alojamiento es obligatorio")
    private Long accommodationTypeId;

    @NotNull(message = "La fecha de entrada es obligatoria")
    @FutureOrPresent(message = "La fecha de entrada no puede estar en el pasado")
    private LocalDate checkInDate;

    @NotNull(message = "La fecha de salida es obligatoria")
    private LocalDate checkOutDate;

    @Min(value = 1, message = "Debe haber al menos 1 adulto")
    @Builder.Default
    private int adultsCount = 1;

    @Min(value = 0, message = "El número de niños no puede ser negativo")
    @Builder.Default
    private int childrenCount = 0;

    @Size(max = 1000, message = "Las notas no pueden superar los 1000 caracteres")
    private String notes;
}
