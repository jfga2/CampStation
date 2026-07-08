package com.juanfer.campings_api.dto.response;

import lombok.Builder;
import lombok.Getter;

/**
 * Imagen/medio de un camping en el panel de gestión.
 */
@Getter
@Builder
public class CampingMediaDto {
    private Long id;
    private String url;
    private String mediaType;
    private String title;
    private int sortOrder;
}
