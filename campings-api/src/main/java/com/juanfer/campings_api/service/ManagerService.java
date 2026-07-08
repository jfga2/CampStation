package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.request.ActivityRequest;
import com.juanfer.campings_api.dto.request.CampingRequest;
import com.juanfer.campings_api.dto.request.CampingServiceRequest;
import com.juanfer.campings_api.dto.request.NotificationRequest;
import com.juanfer.campings_api.dto.response.*;
import com.juanfer.campings_api.exception.AccessForbiddenException;
import com.juanfer.campings_api.exception.ResourceNotFoundException;
import com.juanfer.campings_api.dto.response.PageResponse;
import com.juanfer.campings_api.model.*;
import com.juanfer.campings_api.model.enums.*;
import com.juanfer.campings_api.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Lógica de negocio del panel de gestión de campings (rol CAMPING).
 * Cubre el alta/edición de campings, servicios, actividades, notificaciones
 * y la confirmación/rechazo de reservas de servicios.
 *
 * Toda operación sobre un camping concreto pasa antes por {@link #requireManaged}
 * para garantizar que el usuario autenticado realmente lo administra.
 */
@Service
public class ManagerService {

    @Autowired private CampingRepository campingRepository;
    @Autowired private CampingProfileRepository campingProfileRepository;
    @Autowired private CampingServiceRepository campingServiceRepository;
    @Autowired private ServiceCatalogRepository serviceCatalogRepository;
    @Autowired private ActivityRepository activityRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private ServiceReservationRepository serviceReservationRepository;
    @Autowired private StayRepository stayRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private CamperProfileRepository camperProfileRepository;
    @Autowired private NotificationPreferenceRepository notificationPreferenceRepository;
    @Autowired private CampingMediaRepository campingMediaRepository;
    @Autowired private FileStorageService fileStorageService;

    // ====================================================================
    // Campings
    // ====================================================================

    @Transactional(readOnly = true)
    public List<ManagerCampingDto> getMyCampings(Long userId) {
        return campingProfileRepository.findByUserId(userId).stream()
                .map(profile -> toCampingDto(profile.getCamping(), profile))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ManagerCampingDto getCamping(Long userId, Long campingId) {
        CampingProfile profile = requireManaged(userId, campingId);
        return toCampingDto(profile.getCamping(), profile);
    }

    @Transactional
    public ManagerCampingDto createCamping(Long userId, CampingRequest request) {
        User manager = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Camping camping = new Camping();
        applyCampingFields(camping, request);
        camping.setActive(request.getActive() == null || request.getActive());
        camping = campingRepository.save(camping);

        // El creador queda vinculado como propietario del nuevo camping.
        CampingProfile profile = CampingProfile.builder()
                .user(manager)
                .camping(camping)
                .positionName("Propietario")
                .isOwner(true)
                .build();
        campingProfileRepository.save(profile);

        return toCampingDto(camping, profile);
    }

    @Transactional
    public ManagerCampingDto updateCamping(Long userId, Long campingId, CampingRequest request) {
        CampingProfile profile = requireManaged(userId, campingId);
        Camping camping = profile.getCamping();

        applyCampingFields(camping, request);
        if (request.getActive() != null) {
            camping.setActive(request.getActive());
        }
        camping = campingRepository.save(camping);
        return toCampingDto(camping, profile);
    }

    /** Vuelca los campos del request sobre la entidad (sin tocar el estado activo). */
    private void applyCampingFields(Camping camping, CampingRequest request) {
        camping.setName(request.getName());
        camping.setCategory(request.getCategory());
        camping.setCampingType(parseEnum(CampingType.class, request.getCampingType(), "Tipo de camping"));
        camping.setShortDescription(request.getShortDescription());
        camping.setLongDescription(request.getLongDescription());
        camping.setEmail(request.getEmail());
        camping.setPhone(request.getPhone());
        camping.setWebsite(request.getWebsite());
        camping.setOpeningInfoText(request.getOpeningInfoText());

        camping.setAddress(CampingAddress.builder()
                .address(request.getAddress())
                .city(request.getCity())
                .province(request.getProvince())
                .country(request.getCountry())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .build());

        camping.setBookingConfig(CampingBookingConfig.builder()
                .bookingMode(parseEnum(BookingMode.class, request.getBookingMode(), "Modo de reserva"))
                .externalBookingUrl(request.getExternalBookingUrl())
                .bookingEmail(request.getBookingEmail())
                .build());
    }

    // ====================================================================
    // Catálogo y servicios del camping
    // ====================================================================

    @Transactional(readOnly = true)
    public List<ServiceCatalogDto> getServiceCatalog() {
        return serviceCatalogRepository.findByIsActiveTrue().stream()
                .map(c -> ServiceCatalogDto.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .description(c.getDescription())
                        .icon(c.getIcon())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CampingServiceDto> getCampingServices(Long userId, Long campingId) {
        requireManaged(userId, campingId);
        return campingServiceRepository.findByCampingId(campingId).stream()
                .map(this::toServiceDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public CampingServiceDto addCampingService(Long userId, Long campingId, CampingServiceRequest request) {
        Camping camping = requireManaged(userId, campingId).getCamping();

        ServiceCatalog catalog = serviceCatalogRepository.findById(request.getServiceCatalogId())
                .orElseThrow(() -> new ResourceNotFoundException("El servicio del catálogo no existe"));

        boolean alreadyAdded = campingServiceRepository.findByCampingId(campingId).stream()
                .anyMatch(cs -> cs.getServiceCatalog().getId().equals(catalog.getId()));
        if (alreadyAdded) {
            throw new IllegalArgumentException("Ese servicio ya está añadido a este camping");
        }

        CampingService service = CampingService.builder()
                .camping(camping)
                .serviceCatalog(catalog)
                .customDescription(request.getCustomDescription())
                .imageUrl(request.getImageUrl())
                .reservableFromApp(Boolean.TRUE.equals(request.getReservableFromApp()))
                .isActive(request.getActive() == null || request.getActive())
                .build();
        return toServiceDto(campingServiceRepository.save(service));
    }

    @Transactional
    public CampingServiceDto updateCampingService(Long userId, Long campingId, Long serviceId,
                                                  CampingServiceRequest request) {
        requireManaged(userId, campingId);
        CampingService service = requireCampingService(campingId, serviceId);

        service.setCustomDescription(request.getCustomDescription());
        service.setImageUrl(request.getImageUrl());
        if (request.getReservableFromApp() != null) {
            service.setReservableFromApp(request.getReservableFromApp());
        }
        if (request.getActive() != null) {
            service.setActive(request.getActive());
        }
        return toServiceDto(campingServiceRepository.save(service));
    }

    @Transactional
    public void deleteCampingService(Long userId, Long campingId, Long serviceId) {
        requireManaged(userId, campingId);
        CampingService service = requireCampingService(campingId, serviceId);

        if (!serviceReservationRepository.findByCampingServiceId(serviceId).isEmpty()) {
            throw new IllegalArgumentException(
                    "No se puede eliminar un servicio con reservas asociadas. Desactívalo en su lugar.");
        }
        campingServiceRepository.delete(service);
    }

    // ====================================================================
    // Actividades
    // ====================================================================

    @Transactional(readOnly = true)
    public List<ActivityDto> getCampingActivities(Long userId, Long campingId) {
        requireManaged(userId, campingId);
        return activityRepository.findByCampingId(campingId).stream()
                .map(this::toActivityDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ActivityDto createActivity(Long userId, Long campingId, ActivityRequest request) {
        Camping camping = requireManaged(userId, campingId).getCamping();
        User manager = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        validateActivity(request);

        Activity activity = new Activity();
        activity.setCamping(camping);
        activity.setCreatedByUser(manager);
        applyActivityFields(activity, request);
        return toActivityDto(activityRepository.save(activity));
    }

    @Transactional
    public ActivityDto updateActivity(Long userId, Long campingId, Long activityId, ActivityRequest request) {
        requireManaged(userId, campingId);
        Activity activity = requireActivity(campingId, activityId);
        validateActivity(request);
        applyActivityFields(activity, request);
        return toActivityDto(activityRepository.save(activity));
    }

    @Transactional
    public void cancelActivity(Long userId, Long campingId, Long activityId) {
        requireManaged(userId, campingId);
        Activity activity = requireActivity(campingId, activityId);
        activity.setCancelled(true);
        activityRepository.save(activity);
    }

    private void validateActivity(ActivityRequest request) {
        if (request.getEndsAt() != null && !request.getEndsAt().isAfter(request.getStartsAt())) {
            throw new IllegalArgumentException("La fecha de fin debe ser posterior a la de inicio");
        }
        if (Boolean.TRUE.equals(request.getPaid()) && request.getPrice() == null) {
            throw new IllegalArgumentException("Indica el precio de la actividad de pago");
        }
        if (request.getCapacity() != null && request.getCapacity() < 0) {
            throw new IllegalArgumentException("El aforo no puede ser negativo");
        }
    }

    private void applyActivityFields(Activity activity, ActivityRequest request) {
        boolean paid = Boolean.TRUE.equals(request.getPaid());
        activity.setTitle(request.getTitle());
        activity.setStartsAt(request.getStartsAt());
        activity.setEndsAt(request.getEndsAt());
        activity.setLocation(request.getLocation());
        activity.setDescription(request.getDescription());
        activity.setImageUrl(request.getImageUrl());
        activity.setRequiresRegistration(Boolean.TRUE.equals(request.getRequiresRegistration()));
        activity.setPaid(paid);
        activity.setPrice(paid ? request.getPrice() : null);
        activity.setCapacity(request.getCapacity());
    }

    // ====================================================================
    // Notificaciones
    // ====================================================================

    @Transactional(readOnly = true)
    public List<ManagerNotificationDto> getCampingNotifications(Long userId, Long campingId) {
        requireManaged(userId, campingId);
        return notificationRepository.findByCampingId(campingId).stream()
                .map(n -> ManagerNotificationDto.builder()
                        .id(n.getId())
                        .title(n.getTitle())
                        .body(n.getBody())
                        .targetType(n.getTargetType().name())
                        .recipientCount(n.getRecipients().size())
                        .sentAt(n.getSentAt())
                        .createdAt(n.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public ManagerNotificationDto createNotification(Long userId, Long campingId, NotificationRequest request) {
        Camping camping = requireManaged(userId, campingId).getCamping();
        User manager = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        NotificationTarget target = parseEnum(NotificationTarget.class, request.getTargetType(), "Destinatario");
        if (target == null) {
            throw new IllegalArgumentException("El tipo de destinatario es obligatorio");
        }

        Notification notification = Notification.builder()
                .camping(camping)
                .title(request.getTitle())
                .body(request.getBody())
                .targetType(target)
                .createdByUser(manager)
                .sentAt(LocalDateTime.now())
                .build();

        List<User> recipients = resolveRecipients(campingId, target, request.getUserIds());
        if (recipients.isEmpty()) {
            throw new IllegalArgumentException(
                    "No hay destinatarios para esta notificación con el segmento elegido");
        }
        for (User recipient : recipients) {
            notification.getRecipients().add(NotificationRecipient.builder()
                    .notification(notification)
                    .user(recipient)
                    .deliveryStatus(DeliveryStatus.SENT)
                    .build());
        }

        notification = notificationRepository.save(notification);
        return ManagerNotificationDto.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .body(notification.getBody())
                .targetType(notification.getTargetType().name())
                .recipientCount(notification.getRecipients().size())
                .sentAt(notification.getSentAt())
                .createdAt(notification.getCreatedAt())
                .build();
    }

    /**
     * Calcula los usuarios destinatarios según el tipo de segmento elegido. Los
     * segmentos masivos (huéspedes actuales / pasados) respetan el opt-out del
     * campista; los usuarios seleccionados a mano por el gestor se notifican
     * siempre (suelen ser avisos transaccionales).
     */
    private List<User> resolveRecipients(Long campingId, NotificationTarget target, List<Long> userIds) {
        Map<Long, User> uniqueUsers = new LinkedHashMap<>();

        switch (target) {
            case CURRENT_GUESTS -> stayRepository.findByCampingId(campingId).stream()
                    .filter(s -> s.getStatus() == StayStatus.ACTIVE)
                    .forEach(s -> uniqueUsers.putIfAbsent(s.getCamperUser().getId(), s.getCamperUser()));
            case ALL_PAST_GUESTS -> stayRepository.findByCampingId(campingId).stream()
                    .filter(s -> s.getStatus() != StayStatus.CANCELLED)
                    .forEach(s -> uniqueUsers.putIfAbsent(s.getCamperUser().getId(), s.getCamperUser()));
            case SELECTED_USERS -> {
                if (userIds != null) {
                    userIds.forEach(id -> userRepository.findById(id)
                            .ifPresent(u -> uniqueUsers.putIfAbsent(u.getId(), u)));
                }
            }
        }

        if (target != NotificationTarget.SELECTED_USERS) {
            uniqueUsers.values().removeIf(u -> isOptedOut(u.getId(), campingId));
        }
        return new ArrayList<>(uniqueUsers.values());
    }

    /** {@code true} si el campista ha desactivado las notificaciones de este camping. */
    private boolean isOptedOut(Long userId, Long campingId) {
        return notificationPreferenceRepository.findByUserIdAndCampingId(userId, campingId)
                .map(pref -> !pref.isPushEnabled())
                .orElse(false);
    }

    // ====================================================================
    // Reservas de servicios
    // ====================================================================

    @Transactional(readOnly = true)
    public PageResponse<ManagerReservationDto> getCampingReservations(Long userId, Long campingId,
                                                                      Pageable pageable) {
        requireManaged(userId, campingId);
        Page<ServiceReservation> page =
                serviceReservationRepository.findByCampingService_Camping_Id(campingId, pageable);
        List<ManagerReservationDto> content = page.getContent().stream()
                .map(this::toReservationDto)
                .collect(Collectors.toList());
        return PageResponse.of(page, content);
    }

    @Transactional
    public ManagerReservationDto confirmReservation(Long userId, Long reservationId) {
        return changeReservationStatus(userId, reservationId, ReservationStatus.CONFIRMED);
    }

    @Transactional
    public ManagerReservationDto rejectReservation(Long userId, Long reservationId) {
        return changeReservationStatus(userId, reservationId, ReservationStatus.REJECTED);
    }

    private ManagerReservationDto changeReservationStatus(Long userId, Long reservationId,
                                                          ReservationStatus newStatus) {
        ServiceReservation reservation = serviceReservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reserva no encontrada"));

        Long campingId = reservation.getCampingService().getCamping().getId();
        requireManaged(userId, campingId);

        if (reservation.getStatus() != ReservationStatus.REQUESTED) {
            throw new IllegalArgumentException(
                    "Solo se pueden gestionar reservas en estado solicitado");
        }
        reservation.setStatus(newStatus);
        return toReservationDto(serviceReservationRepository.save(reservation));
    }

    // ====================================================================
    // Estancias
    // ====================================================================

    /** Estancias reservadas en el camping (paginadas; por defecto, check-in descendente). */
    @Transactional(readOnly = true)
    public PageResponse<ManagerStayDto> getCampingStays(Long userId, Long campingId, Pageable pageable) {
        requireManaged(userId, campingId);
        Page<Stay> page = stayRepository.findByCampingId(campingId, pageable);
        List<ManagerStayDto> content = page.getContent().stream()
                .map(this::toStayDto)
                .collect(Collectors.toList());
        return PageResponse.of(page, content);
    }

    private ManagerStayDto toStayDto(Stay stay) {
        User camper = stay.getCamperUser();
        String camperName = camperProfileRepository.findByUserId(camper.getId())
                .map(p -> ((p.getFirstName() != null ? p.getFirstName() : "")
                        + " " + (p.getLastName() != null ? p.getLastName() : "")).trim())
                .filter(name -> !name.isBlank())
                .orElse(camper.getEmail());

        return ManagerStayDto.builder()
                .id(stay.getId())
                .camperName(camperName)
                .camperEmail(camper.getEmail())
                .accommodationTypeLabel(stay.getAccommodationType() != null
                        ? stay.getAccommodationType().getLabel() : null)
                .checkInDate(stay.getCheckInDate())
                .checkOutDate(stay.getCheckOutDate())
                .adultsCount(stay.getAdultsCount())
                .childrenCount(stay.getChildrenCount())
                .status(stay.getStatus().name())
                .linkedByMethod(stay.getLinkedByMethod() != null
                        ? stay.getLinkedByMethod().name() : null)
                .notes(stay.getNotes())
                .createdAt(stay.getCreatedAt())
                .build();
    }

    // ====================================================================
    // Imágenes / media
    // ====================================================================

    @Transactional(readOnly = true)
    public List<CampingMediaDto> getCampingMedia(Long userId, Long campingId) {
        requireManaged(userId, campingId);
        return campingMediaRepository.findByCampingIdOrderBySortOrderAsc(campingId).stream()
                .map(this::toMediaDto)
                .collect(Collectors.toList());
    }

    /** Sube una imagen al disco y la registra como media del camping (al final del orden). */
    @Transactional
    public CampingMediaDto addCampingMedia(Long userId, Long campingId, MultipartFile file,
                                           String title, String mediaType) {
        Camping camping = requireManaged(userId, campingId).getCamping();

        String url = fileStorageService.store(file);
        int nextOrder = campingMediaRepository.findByCampingIdOrderBySortOrderAsc(campingId).stream()
                .mapToInt(CampingMedia::getSortOrder)
                .max()
                .orElse(-1) + 1;

        MediaType type = parseEnum(MediaType.class, mediaType, "Tipo de medio");
        CampingMedia media = CampingMedia.builder()
                .camping(camping)
                .url(url)
                .title(title)
                .mediaType(type != null ? type : MediaType.PHOTO)
                .sortOrder(nextOrder)
                .build();
        return toMediaDto(campingMediaRepository.save(media));
    }

    @Transactional
    public void deleteCampingMedia(Long userId, Long campingId, Long mediaId) {
        requireManaged(userId, campingId);
        CampingMedia media = campingMediaRepository.findById(mediaId)
                .orElseThrow(() -> new ResourceNotFoundException("Imagen no encontrada"));
        if (!media.getCamping().getId().equals(campingId)) {
            throw new AccessForbiddenException("La imagen no pertenece a este camping");
        }
        fileStorageService.delete(media.getUrl());
        campingMediaRepository.delete(media);
    }

    private CampingMediaDto toMediaDto(CampingMedia media) {
        return CampingMediaDto.builder()
                .id(media.getId())
                .url(media.getUrl())
                .mediaType(media.getMediaType() != null ? media.getMediaType().name() : null)
                .title(media.getTitle())
                .sortOrder(media.getSortOrder())
                .build();
    }

    // ====================================================================
    // Helpers
    // ====================================================================

    /**
     * Comprueba que el usuario administra el camping indicado y devuelve su
     * perfil de gestión. Lanza 404 si el camping no existe y 403 si no lo gestiona.
     */
    private CampingProfile requireManaged(Long userId, Long campingId) {
        if (!campingRepository.existsById(campingId)) {
            throw new ResourceNotFoundException("Camping no encontrado");
        }
        return campingProfileRepository.findByUserIdAndCampingId(userId, campingId)
                .orElseThrow(() -> new AccessForbiddenException("No gestionas este camping"));
    }

    private CampingService requireCampingService(Long campingId, Long serviceId) {
        CampingService service = campingServiceRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));
        if (!service.getCamping().getId().equals(campingId)) {
            throw new AccessForbiddenException("El servicio no pertenece a este camping");
        }
        return service;
    }

    private Activity requireActivity(Long campingId, Long activityId) {
        Activity activity = activityRepository.findById(activityId)
                .orElseThrow(() -> new ResourceNotFoundException("Actividad no encontrada"));
        if (!activity.getCamping().getId().equals(campingId)) {
            throw new AccessForbiddenException("La actividad no pertenece a este camping");
        }
        return activity;
    }

    private <E extends Enum<E>> E parseEnum(Class<E> type, String value, String fieldLabel) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return Enum.valueOf(type, value.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(fieldLabel + " no válido: " + value);
        }
    }

    private ManagerCampingDto toCampingDto(Camping camping, CampingProfile profile) {
        CampingAddress addr = camping.getAddress();
        CampingBookingConfig booking = camping.getBookingConfig();

        long pendingReservations = serviceReservationRepository
                .findByCampingService_Camping_Id(camping.getId()).stream()
                .filter(r -> r.getStatus() == ReservationStatus.REQUESTED)
                .count();
        long activeActivities = activityRepository.findByCampingId(camping.getId()).stream()
                .filter(a -> !a.isCancelled())
                .count();

        return ManagerCampingDto.builder()
                .id(camping.getId())
                .name(camping.getName())
                .category(camping.getCategory())
                .campingType(camping.getCampingType() != null ? camping.getCampingType().name() : null)
                .shortDescription(camping.getShortDescription())
                .longDescription(camping.getLongDescription())
                .email(camping.getEmail())
                .phone(camping.getPhone())
                .website(camping.getWebsite())
                .address(addr != null ? addr.getAddress() : null)
                .city(addr != null ? addr.getCity() : null)
                .province(addr != null ? addr.getProvince() : null)
                .country(addr != null ? addr.getCountry() : null)
                .latitude(addr != null ? addr.getLatitude() : null)
                .longitude(addr != null ? addr.getLongitude() : null)
                .openingInfoText(camping.getOpeningInfoText())
                .bookingMode(booking != null && booking.getBookingMode() != null
                        ? booking.getBookingMode().name() : null)
                .externalBookingUrl(booking != null ? booking.getExternalBookingUrl() : null)
                .bookingEmail(booking != null ? booking.getBookingEmail() : null)
                .active(camping.isActive())
                .owner(profile.isOwner())
                .positionName(profile.getPositionName())
                .servicesCount(campingServiceRepository.findByCampingId(camping.getId()).size())
                .activitiesCount((int) activeActivities)
                .pendingReservationsCount((int) pendingReservations)
                .createdAt(camping.getCreatedAt())
                .updatedAt(camping.getUpdatedAt())
                .build();
    }

    private CampingServiceDto toServiceDto(CampingService service) {
        return CampingServiceDto.builder()
                .id(service.getId())
                .serviceCatalogId(service.getServiceCatalog().getId())
                .name(service.getServiceCatalog().getName())
                .icon(service.getServiceCatalog().getIcon())
                .customDescription(service.getCustomDescription())
                .imageUrl(service.getImageUrl())
                .reservableFromApp(service.isReservableFromApp())
                .active(service.isActive())
                .build();
    }

    private ActivityDto toActivityDto(Activity activity) {
        long registeredCount = activity.getRegistrations().stream()
                .filter(r -> r.getStatus() != RegistrationStatus.CANCELLED)
                .count();
        return ActivityDto.builder()
                .id(activity.getId())
                .campingId(activity.getCamping().getId())
                .campingName(activity.getCamping().getName())
                .title(activity.getTitle())
                .startsAt(activity.getStartsAt())
                .endsAt(activity.getEndsAt())
                .location(activity.getLocation())
                .description(activity.getDescription())
                .imageUrl(activity.getImageUrl())
                .requiresRegistration(activity.isRequiresRegistration())
                .isPaid(activity.isPaid())
                .price(activity.getPrice())
                .capacity(activity.getCapacity())
                .registeredCount((int) registeredCount)
                .isCancelled(activity.isCancelled())
                .isUserRegistered(false)
                .build();
    }

    private ManagerReservationDto toReservationDto(ServiceReservation reservation) {
        User camper = reservation.getCamperUser();
        String camperName = camperProfileRepository.findByUserId(camper.getId())
                .map(p -> ((p.getFirstName() != null ? p.getFirstName() : "")
                        + " " + (p.getLastName() != null ? p.getLastName() : "")).trim())
                .filter(name -> !name.isBlank())
                .orElse(camper.getEmail());

        return ManagerReservationDto.builder()
                .id(reservation.getId())
                .campingServiceId(reservation.getCampingService().getId())
                .serviceName(reservation.getCampingService().getServiceCatalog().getName())
                .serviceIcon(reservation.getCampingService().getServiceCatalog().getIcon())
                .camperName(camperName)
                .camperEmail(camper.getEmail())
                .stayId(reservation.getStay() != null ? reservation.getStay().getId() : null)
                .requestedDatetime(reservation.getRequestedDatetime())
                .adultsCount(reservation.getAdultsCount())
                .childrenCount(reservation.getChildrenCount())
                .message(reservation.getMessage())
                .status(reservation.getStatus().name())
                .createdAt(reservation.getCreatedAt())
                .build();
    }
}
