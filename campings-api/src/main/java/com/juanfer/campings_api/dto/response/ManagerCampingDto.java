package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Vista de un camping para el panel de gestión: incluye todos los campos
 * editables más metadatos de gestión (rol del usuario, contadores).
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ManagerCampingDto {
    private Long id;
    private String name;
    private Integer category;
    private String campingType;
    private String shortDescription;
    private String longDescription;
    private String email;
    private String phone;
    private String website;

    // Dirección
    private String address;
    private String city;
    private String province;
    private String country;
    private Double latitude;
    private Double longitude;

    private String openingInfoText;

    // Reservas
    private String bookingMode;
    private String externalBookingUrl;
    private String bookingEmail;

    private boolean active;

    // Metadatos de gestión
    private boolean owner;
    private String positionName;

    // Contadores para el panel
    private int servicesCount;
    private int activitiesCount;
    private int pendingReservationsCount;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
