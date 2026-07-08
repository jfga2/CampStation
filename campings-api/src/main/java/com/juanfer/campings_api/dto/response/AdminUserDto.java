package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Vista de un usuario para el panel de administración: datos de la cuenta
 * más el nombre del perfil y, para gestores, cuántos campings administra.
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AdminUserDto {
    private Long id;
    private String email;
    private String role;
    private String displayName;
    private boolean emailVerified;
    private boolean blocked;
    private int managedCampingsCount;
    private LocalDateTime createdAt;
}
