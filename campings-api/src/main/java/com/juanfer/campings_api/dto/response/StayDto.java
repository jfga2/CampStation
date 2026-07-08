package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@AllArgsConstructor
public class StayDto {
    private Long id;
    private Long campingId;
    private String campingName;
    private Long accommodationTypeId;
    private String accommodationTypeLabel;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private int adultsCount;
    private int childrenCount;
    private String status;
    private String notes;
    private LocalDateTime createdAt;
}
