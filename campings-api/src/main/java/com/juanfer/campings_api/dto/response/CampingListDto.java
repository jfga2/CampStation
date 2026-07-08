package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@AllArgsConstructor
public class CampingListDto {
    private Long id;
    private String name;
    private Integer category;
    private String campingType;
    private String shortDescription;
    private String city;
    private String province;
    private BigDecimal minPrice;
    private String imageUrl;
    private java.util.List<String> services;
}
