package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

/**
 * Datos para crear o editar un camping desde el panel de gestión.
 * Los campos de dirección y reservas se aplanan aquí y el servicio los
 * reagrupa en los embeddables {@code CampingAddress} y {@code CampingBookingConfig}.
 */
@Getter
@Setter
public class CampingRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 150, message = "El nombre no puede superar 150 caracteres")
    private String name;

    @Min(value = 1, message = "La categoría mínima es 1 estrella")
    @Max(value = 5, message = "La categoría máxima es 5 estrellas")
    private Integer category;

    /** Nombre del enum CampingType (BEACH, MOUNTAIN, ...). Opcional. */
    private String campingType;

    @Size(max = 300, message = "La descripción corta no puede superar 300 caracteres")
    private String shortDescription;

    private String longDescription;

    @Email(message = "El email no es válido")
    @Size(max = 255)
    private String email;

    @Size(max = 30)
    private String phone;

    @Size(max = 512)
    private String website;

    // --- Dirección ---
    @Size(max = 255)
    private String address;

    @Size(max = 100)
    private String city;

    @Size(max = 100)
    private String province;

    @Size(max = 100)
    private String country;

    private Double latitude;

    private Double longitude;

    @Size(max = 500)
    private String openingInfoText;

    // --- Configuración de reservas ---
    /** Nombre del enum BookingMode (DIRECT, EXTERNAL_URL, EMAIL, NONE). Opcional. */
    private String bookingMode;

    @Size(max = 512)
    private String externalBookingUrl;

    @Email(message = "El email de reservas no es válido")
    @Size(max = 255)
    private String bookingEmail;

    /** Si el camping aparece o no en el listado público. Opcional (por defecto activo al crear). */
    private Boolean active;
}
