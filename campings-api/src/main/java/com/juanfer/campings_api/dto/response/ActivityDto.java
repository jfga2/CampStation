package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@AllArgsConstructor
public class ActivityDto {
    private Long id;
    private Long campingId;
    private String campingName;
    private String title;
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;
    private String location;
    private String description;
    private String imageUrl;
    private boolean requiresRegistration;
    private boolean isPaid;
    private BigDecimal price;
    private Integer capacity;
    private int registeredCount;
    private boolean isCancelled;
    private boolean isUserRegistered; // true si el camper actual ya está registrado
}
