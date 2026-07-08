package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@AllArgsConstructor
public class NotificationDto {
    private Long id;
    private Long notificationId;
    private String campingName;
    private String title;
    private String body;
    private LocalDateTime sentAt;
    private LocalDateTime readAt;
}
