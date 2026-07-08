package com.juanfer.campings_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
@AllArgsConstructor
public class CampingDetailDto {
    private Long id;
    private String name;
    private Integer category;
    private String campingType;
    private String shortDescription;
    private String longDescription;
    private String email;
    private String phone;
    private String website;

    // Address
    private String address;
    private String city;
    private String province;
    private String country;
    private Double latitude;
    private Double longitude;

    // Opening info
    private String openingInfoText;

    // Booking config
    private String bookingMode;
    private String externalBookingUrl;
    private String bookingEmail;

    // Collections
    private List<AccommodationTypeDto> accommodationTypes;
    private List<MediaDto> media;
    private List<ServiceDto> services;
    private List<ActivityDto> activities;

    @Getter
    @Setter
    @Builder
    @AllArgsConstructor
    public static class AccommodationTypeDto {
        private Long id;
        private String label;
        private BigDecimal minPrice;
        private Integer quantity;
    }

    @Getter
    @Setter
    @Builder
    @AllArgsConstructor
    public static class MediaDto {
        private Long id;
        private String url;
        private String mediaType;
        private String caption;
    }

    @Getter
    @Setter
    @Builder
    @AllArgsConstructor
    public static class ServiceDto {
        private Long campingServiceId;
        private String name;
        private String icon;
        private boolean reservable;
    }
}
