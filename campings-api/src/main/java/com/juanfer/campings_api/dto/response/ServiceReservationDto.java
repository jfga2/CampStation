package com.juanfer.campings_api.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceReservationDto {

    private Long id;
    private Long campingServiceId;
    private String serviceName;
    private String serviceIcon;
    private String campingName;
    private Long stayId;
    private LocalDateTime requestedDatetime;
    private int adultsCount;
    private int childrenCount;
    private String message;
    private String status;
    private LocalDateTime createdAt;
}
