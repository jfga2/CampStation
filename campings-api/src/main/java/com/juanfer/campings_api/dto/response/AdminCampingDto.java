package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Vista de un camping para la moderación desde el panel de administración.
 */
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AdminCampingDto {
    private Long id;
    private String name;
    private Integer category;
    private String campingType;
    private String city;
    private String province;
    private boolean active;
    private String ownerEmail;
    private int servicesCount;
    private int activitiesCount;
    private LocalDateTime createdAt;
}
