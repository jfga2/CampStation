package com.juanfer.campings_api.dto.response;

import lombok.Builder;
import lombok.Getter;

/**
 * Preferencia de notificaciones del campista respecto a un camping concreto.
 */
@Getter
@Builder
public class NotificationPreferenceDto {
    private Long campingId;
    private String campingName;
    private boolean pushEnabled;
}
