package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceReservationRequest {

    @NotNull(message = "El servicio es obligatorio")
    private Long campingServiceId;

    private Long stayId;

    @NotNull(message = "La fecha y hora son obligatorias")
    private LocalDateTime requestedDatetime;

    @Min(value = 1, message = "Debe haber al menos 1 adulto")
    @Builder.Default
    private int adultsCount = 1;

    @Min(value = 0)
    @Builder.Default
    private int childrenCount = 0;

    private String message;
}
