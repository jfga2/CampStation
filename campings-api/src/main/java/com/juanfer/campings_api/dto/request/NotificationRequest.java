package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * Datos para crear y enviar una notificación a los campistas de un camping.
 */
@Getter
@Setter
public class NotificationRequest {

    @NotBlank(message = "El título es obligatorio")
    private String title;

    @NotBlank(message = "El cuerpo del mensaje es obligatorio")
    private String body;

    /**
     * Nombre del enum NotificationTarget:
     * CURRENT_GUESTS  -> campistas con estancia activa
     * ALL_PAST_GUESTS -> todos los campistas que han tenido alguna estancia
     * SELECTED_USERS  -> los usuarios indicados en {@link #userIds}
     */
    @NotBlank(message = "El destinatario es obligatorio")
    private String targetType;

    /** Solo se usa cuando targetType = SELECTED_USERS. */
    private List<Long> userIds;
}
