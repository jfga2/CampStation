package com.juanfer.campings_api.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * Dispositivo registrado para notificaciones push de un usuario.
 */
@Getter
@Builder
public class PushDeviceDto {
    private Long id;
    private String platform;
    private LocalDateTime lastSeenAt;
    private boolean active;
}
