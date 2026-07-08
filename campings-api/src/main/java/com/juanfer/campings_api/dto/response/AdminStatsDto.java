package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Métricas globales de la plataforma para el dashboard del panel de
 * administración.
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AdminStatsDto {
    private long totalUsers;
    private long campers;
    private long managers;
    private long admins;
    private long blockedUsers;

    private long totalCampings;
    private long activeCampings;
    private long inactiveCampings;

    private long totalStays;
    private long totalActivities;
    private long totalServiceReservations;
}
