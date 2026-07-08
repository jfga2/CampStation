package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Reserva de un servicio, en la vista de gestión del camping
 * (incluye los datos del campista que la solicitó).
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ManagerReservationDto {
    private Long id;
    private Long campingServiceId;
    private String serviceName;
    private String serviceIcon;
    private String camperName;
    private String camperEmail;
    private Long stayId;
    private LocalDateTime requestedDatetime;
    private int adultsCount;
    private int childrenCount;
    private String message;
    private String status;
    private LocalDateTime createdAt;
}
