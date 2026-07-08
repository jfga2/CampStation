package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Notificación enviada por un camping, en su vista de gestión
 * (incluye el número de destinatarios alcanzados).
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ManagerNotificationDto {
    private Long id;
    private String title;
    private String body;
    private String targetType;
    private int recipientCount;
    private LocalDateTime sentAt;
    private LocalDateTime createdAt;
}
