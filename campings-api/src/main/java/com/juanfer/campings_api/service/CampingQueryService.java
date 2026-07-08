package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.request.CampingFilter;
import com.juanfer.campings_api.dto.response.ActivityDto;
import com.juanfer.campings_api.dto.response.CampingDetailDto;
import com.juanfer.campings_api.dto.response.CampingListDto;
import com.juanfer.campings_api.dto.response.PageResponse;
import com.juanfer.campings_api.model.Camping;
import com.juanfer.campings_api.repository.ActivityRepository;
import com.juanfer.campings_api.repository.CampingRepository;
import com.juanfer.campings_api.repository.spec.CampingSpecifications;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CampingQueryService {

    @Autowired
    private CampingRepository campingRepository;

    @Autowired
    private ActivityRepository activityRepository;

    /**
     * Catálogo público paginado y filtrado. El filtrado y el conteo se hacen en
     * base de datos (Specifications), de modo que la paginación escala sin cargar
     * todos los campings en memoria.
     */
    @Transactional(readOnly = true)
    public PageResponse<CampingListDto> searchCampings(CampingFilter filter, Pageable pageable) {
        Page<Camping> page = campingRepository.findAll(
                CampingSpecifications.publicCatalog(filter), pageable);
        List<CampingListDto> content = page.getContent().stream()
                .map(this::toListDto)
                .collect(Collectors.toList());
        return PageResponse.of(page, content);
    }

    @Transactional(readOnly = true)
    public CampingDetailDto getCampingDetail(Long campingId) {
        Camping camping = campingRepository.findById(campingId)
                .orElseThrow(() -> new RuntimeException("Camping not found"));

        List<ActivityDto> activities = activityRepository.findByCampingId(campingId).stream()
                .filter(a -> !a.isCancelled())
                .map(a -> ActivityDto.builder()
                        .id(a.getId())
                        .campingId(camping.getId())
                        .campingName(camping.getName())
                        .title(a.getTitle())
                        .startsAt(a.getStartsAt())
                        .endsAt(a.getEndsAt())
                        .location(a.getLocation())
                        .description(a.getDescription())
                        .imageUrl(a.getImageUrl())
                        .requiresRegistration(a.isRequiresRegistration())
                        .isPaid(a.isPaid())
                        .price(a.getPrice())
                        .capacity(a.getCapacity())
                        .registeredCount(a.getRegistrations() != null ? a.getRegistrations().size() : 0)
                        .isCancelled(a.isCancelled())
                        .isUserRegistered(false) // public endpoint, no user context
                        .build())
                .collect(Collectors.toList());

        return CampingDetailDto.builder()
                .id(camping.getId())
                .name(camping.getName())
                .category(camping.getCategory())
                .campingType(camping.getCampingType() != null ? camping.getCampingType().name() : null)
                .shortDescription(camping.getShortDescription())
                .longDescription(camping.getLongDescription())
                .email(camping.getEmail())
                .phone(camping.getPhone())
                .website(camping.getWebsite())
                .address(camping.getAddress() != null ? camping.getAddress().getAddress() : null)
                .city(camping.getAddress() != null ? camping.getAddress().getCity() : null)
                .province(camping.getAddress() != null ? camping.getAddress().getProvince() : null)
                .country(camping.getAddress() != null ? camping.getAddress().getCountry() : null)
                .latitude(camping.getAddress() != null ? camping.getAddress().getLatitude() : null)
                .longitude(camping.getAddress() != null ? camping.getAddress().getLongitude() : null)
                .openingInfoText(camping.getOpeningInfoText())
                .bookingMode(camping.getBookingConfig() != null
                        && camping.getBookingConfig().getBookingMode() != null
                        ? camping.getBookingConfig().getBookingMode().name() : null)
                .externalBookingUrl(camping.getBookingConfig() != null
                        ? camping.getBookingConfig().getExternalBookingUrl() : null)
                .bookingEmail(camping.getBookingConfig() != null
                        ? camping.getBookingConfig().getBookingEmail() : null)
                .accommodationTypes(camping.getAccommodationTypes().stream()
                        .map(at -> CampingDetailDto.AccommodationTypeDto.builder()
                                .id(at.getId())
                                .label(at.getLabel())
                                .minPrice(at.getMinPrice())
                                .quantity(at.getQuantity())
                                .build())
                        .collect(Collectors.toList()))
                .media(camping.getMedia().stream()
                        .map(m -> CampingDetailDto.MediaDto.builder()
                                .id(m.getId())
                                .url(m.getUrl())
                                .mediaType(m.getMediaType() != null ? m.getMediaType().name() : null)
                                .caption(m.getTitle())
                                .build())
                        .collect(Collectors.toList()))
                .services(camping.getServices().stream()
                        .filter(s -> s.isActive())
                        .map(s -> CampingDetailDto.ServiceDto.builder()
                                .campingServiceId(s.getId())
                                .name(s.getServiceCatalog().getName())
                                .icon(s.getServiceCatalog().getIcon())
                                .reservable(s.isReservableFromApp())
                                .build())
                        .collect(Collectors.toList()))
                .activities(activities)
                .build();
    }

    private CampingListDto toListDto(Camping camping) {
        // Get minimum price from accommodation types
        BigDecimal minPrice = camping.getAccommodationTypes().stream()
                .map(at -> at.getMinPrice())
                .filter(p -> p != null)
                .min(BigDecimal::compareTo)
                .orElse(null);

        // Get first image URL
        String imageUrl = camping.getMedia().stream()
                .filter(m -> m.getMediaType() != null && m.getMediaType().name().equals("PHOTO"))
                .map(m -> m.getUrl())
                .findFirst()
                .orElse(null);

        // Get service names
        List<String> serviceNames = camping.getServices().stream()
                .filter(s -> s.isActive())
                .map(s -> s.getServiceCatalog().getName())
                .collect(Collectors.toList());

        return CampingListDto.builder()
                .id(camping.getId())
                .name(camping.getName())
                .category(camping.getCategory())
                .campingType(camping.getCampingType() != null ? camping.getCampingType().name() : null)
                .shortDescription(camping.getShortDescription())
                .city(camping.getAddress() != null ? camping.getAddress().getCity() : null)
                .province(camping.getAddress() != null ? camping.getAddress().getProvince() : null)
                .minPrice(minPrice)
                .imageUrl(imageUrl)
                .services(serviceNames)
                .build();
    }
}
