package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Estancia de un campista vista desde el panel de gestión del camping
 * (incluye los datos del campista que la reservó).
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ManagerStayDto {
    private Long id;
    private String camperName;
    private String camperEmail;
    private String accommodationTypeLabel;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private int adultsCount;
    private int childrenCount;
    private String status;
    private String linkedByMethod;
    private String notes;
    private LocalDateTime createdAt;
}
