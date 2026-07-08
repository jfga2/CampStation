package com.juanfer.campings_api.controller;

import com.juanfer.campings_api.dto.request.ActivityRequest;
import com.juanfer.campings_api.dto.request.CampingRequest;
import com.juanfer.campings_api.dto.request.CampingServiceRequest;
import com.juanfer.campings_api.dto.request.NotificationRequest;
import com.juanfer.campings_api.dto.response.*;
import com.juanfer.campings_api.security.UserDetailsImpl;
import com.juanfer.campings_api.service.ManagerService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * API del panel de gestión de campings. Todos los endpoints requieren rol
 * CAMPING y operan únicamente sobre campings que el usuario administra.
 */
@RestController
@RequestMapping("/api/manager")
@PreAuthorize("hasRole('CAMPING')")
@Tag(name = "Gestión de camping", description = "Panel del gestor: campings, servicios, actividades, notificaciones, reservas y estancias (rol CAMPING)")
public class ManagerController {

    @Autowired
    private ManagerService managerService;

    // ========== Campings ==========

    @GetMapping("/campings")
    public ResponseEntity<List<ManagerCampingDto>> getMyCampings(
            @AuthenticationPrincipal UserDetailsImpl user) {
        return ResponseEntity.ok(managerService.getMyCampings(user.getId()));
    }

    @GetMapping("/campings/{campingId}")
    public ResponseEntity<ManagerCampingDto> getCamping(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId) {
        return ResponseEntity.ok(managerService.getCamping(user.getId(), campingId));
    }

    @PostMapping("/campings")
    public ResponseEntity<ManagerCampingDto> createCamping(
            @AuthenticationPrincipal UserDetailsImpl user,
            @Valid @RequestBody CampingRequest request) {
        ManagerCampingDto created = managerService.createCamping(user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/campings/{campingId}")
    public ResponseEntity<ManagerCampingDto> updateCamping(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @Valid @RequestBody CampingRequest request) {
        return ResponseEntity.ok(managerService.updateCamping(user.getId(), campingId, request));
    }

    // ========== Catálogo de servicios ==========

    @GetMapping("/service-catalog")
    public ResponseEntity<List<ServiceCatalogDto>> getServiceCatalog() {
        return ResponseEntity.ok(managerService.getServiceCatalog());
    }

    // ========== Servicios del camping ==========

    @GetMapping("/campings/{campingId}/services")
    public ResponseEntity<List<CampingServiceDto>> getServices(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId) {
        return ResponseEntity.ok(managerService.getCampingServices(user.getId(), campingId));
    }

    @PostMapping("/campings/{campingId}/services")
    public ResponseEntity<CampingServiceDto> addService(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @Valid @RequestBody CampingServiceRequest request) {
        CampingServiceDto created = managerService.addCampingService(user.getId(), campingId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/campings/{campingId}/services/{serviceId}")
    public ResponseEntity<CampingServiceDto> updateService(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @PathVariable Long serviceId,
            @Valid @RequestBody CampingServiceRequest request) {
        return ResponseEntity.ok(
                managerService.updateCampingService(user.getId(), campingId, serviceId, request));
    }

    @DeleteMapping("/campings/{campingId}/services/{serviceId}")
    public ResponseEntity<?> deleteService(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @PathVariable Long serviceId) {
        managerService.deleteCampingService(user.getId(), campingId, serviceId);
        return ResponseEntity.ok(Map.of("message", "Servicio eliminado"));
    }

    // ========== Actividades ==========

    @GetMapping("/campings/{campingId}/activities")
    public ResponseEntity<List<ActivityDto>> getActivities(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId) {
        return ResponseEntity.ok(managerService.getCampingActivities(user.getId(), campingId));
    }

    @PostMapping("/campings/{campingId}/activities")
    public ResponseEntity<ActivityDto> createActivity(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @Valid @RequestBody ActivityRequest request) {
        ActivityDto created = managerService.createActivity(user.getId(), campingId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/campings/{campingId}/activities/{activityId}")
    public ResponseEntity<ActivityDto> updateActivity(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @PathVariable Long activityId,
            @Valid @RequestBody ActivityRequest request) {
        return ResponseEntity.ok(
                managerService.updateActivity(user.getId(), campingId, activityId, request));
    }

    @DeleteMapping("/campings/{campingId}/activities/{activityId}")
    public ResponseEntity<?> cancelActivity(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @PathVariable Long activityId) {
        managerService.cancelActivity(user.getId(), campingId, activityId);
        return ResponseEntity.ok(Map.of("message", "Actividad cancelada"));
    }

    // ========== Notificaciones ==========

    @GetMapping("/campings/{campingId}/notifications")
    public ResponseEntity<List<ManagerNotificationDto>> getNotifications(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId) {
        return ResponseEntity.ok(managerService.getCampingNotifications(user.getId(), campingId));
    }

    @PostMapping("/campings/{campingId}/notifications")
    public ResponseEntity<ManagerNotificationDto> createNotification(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @Valid @RequestBody NotificationRequest request) {
        ManagerNotificationDto created =
                managerService.createNotification(user.getId(), campingId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // ========== Reservas de servicios ==========

    @GetMapping("/campings/{campingId}/reservations")
    public ResponseEntity<PageResponse<ManagerReservationDto>> getReservations(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(managerService.getCampingReservations(user.getId(), campingId, pageable));
    }

    @PutMapping("/reservations/{reservationId}/confirm")
    public ResponseEntity<ManagerReservationDto> confirmReservation(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long reservationId) {
        return ResponseEntity.ok(managerService.confirmReservation(user.getId(), reservationId));
    }

    @PutMapping("/reservations/{reservationId}/reject")
    public ResponseEntity<ManagerReservationDto> rejectReservation(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long reservationId) {
        return ResponseEntity.ok(managerService.rejectReservation(user.getId(), reservationId));
    }

    // ========== Estancias ==========

    @GetMapping("/campings/{campingId}/stays")
    public ResponseEntity<PageResponse<ManagerStayDto>> getStays(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @PageableDefault(size = 20, sort = "checkInDate", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(managerService.getCampingStays(user.getId(), campingId, pageable));
    }

    // ========== Imágenes / media ==========

    @GetMapping("/campings/{campingId}/media")
    public ResponseEntity<List<CampingMediaDto>> getMedia(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId) {
        return ResponseEntity.ok(managerService.getCampingMedia(user.getId(), campingId));
    }

    @PostMapping(value = "/campings/{campingId}/media", consumes = "multipart/form-data")
    public ResponseEntity<CampingMediaDto> uploadMedia(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String mediaType) {
        CampingMediaDto created =
                managerService.addCampingMedia(user.getId(), campingId, file, title, mediaType);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/campings/{campingId}/media/{mediaId}")
    public ResponseEntity<?> deleteMedia(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable Long campingId,
            @PathVariable Long mediaId) {
        managerService.deleteCampingMedia(user.getId(), campingId, mediaId);
        return ResponseEntity.ok(Map.of("message", "Imagen eliminada"));
    }
}
