package com.juanfer.campings_api.dto.request;

import com.juanfer.campings_api.model.enums.UserRole;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

/**
 * Cambio de rol de un usuario desde el panel de administración.
 */
@Getter
@Setter
public class UpdateUserRoleRequest {

    @NotNull(message = "El rol es obligatorio")
    private UserRole role;
}
