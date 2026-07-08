package com.juanfer.campings_api.controller;

import com.juanfer.campings_api.dto.request.ActivityRegistrationRequest;
import com.juanfer.campings_api.dto.request.RegisterPushDeviceRequest;
import com.juanfer.campings_api.dto.request.ServiceReservationRequest;
import com.juanfer.campings_api.dto.request.StayRequest;
import com.juanfer.campings_api.dto.request.UpdateCamperProfileRequest;
import com.juanfer.campings_api.dto.request.UpdateNotificationPreferenceRequest;
import com.juanfer.campings_api.dto.response.*;
import com.juanfer.campings_api.security.UserDetailsImpl;
import com.juanfer.campings_api.service.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/camper")
@PreAuthorize("hasRole('CAMPER')")
@Tag(name = "Campista", description = "Panel del campista: perfil, estancias, actividades, reservas, notificaciones y dispositivos (rol CAMPER)")
public class CamperController {

    @Autowired
    private CamperService camperService;

    @Autowired
    private StayService stayService;

    @Autowired
    private ActivityService activityService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private ServiceReservationService serviceReservationService;

    @Autowired
    private PushDeviceService pushDeviceService;

    // ========== Profile ==========

    @GetMapping("/profile")
    public ResponseEntity<CamperProfileDto> getProfile(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(camperService.getProfile(userDetails.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<CamperProfileDto> updateProfile(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody UpdateCamperProfileRequest request) {
        return ResponseEntity.ok(camperService.updateProfile(userDetails.getId(), request));
    }

    // ========== Stays ==========

    @GetMapping("/stays")
    public ResponseEntity<List<StayDto>> getMyStays(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(stayService.getCamperStays(userDetails.getId()));
    }

    @GetMapping("/stays/{id}")
    public ResponseEntity<StayDto> getStayDetail(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id) {
        return ResponseEntity.ok(stayService.getStayDetail(id, userDetails.getId()));
    }

    @PostMapping("/stays")
    public ResponseEntity<StayDto> createStay(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody StayRequest request) {
        StayDto created = stayService.createStay(userDetails.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/stays/{id}")
    public ResponseEntity<?> cancelStay(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id) {
        stayService.cancelStay(userDetails.getId(), id);
        return ResponseEntity.ok(Map.of("message", "Estancia cancelada"));
    }

    // ========== Activities ==========

    @GetMapping("/activities")
    public ResponseEntity<List<ActivityDto>> getMyActivities(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(activityService.getCamperRegistrations(userDetails.getId()));
    }

    @PostMapping("/activities/register")
    public ResponseEntity<?> registerForActivity(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody ActivityRegistrationRequest request) {
        activityService.registerForActivity(userDetails.getId(), request);
        return ResponseEntity.ok(Map.of("message", "Registered successfully"));
    }

    @DeleteMapping("/activities/{activityId}")
    public ResponseEntity<?> cancelRegistration(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long activityId) {
        activityService.cancelRegistration(userDetails.getId(), activityId);
        return ResponseEntity.ok(Map.of("message", "Registration cancelled"));
    }

    // ========== Notifications ==========

    @GetMapping("/notifications")
    public ResponseEntity<List<NotificationDto>> getMyNotifications(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(notificationService.getCamperNotifications(userDetails.getId()));
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<?> markAsRead(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id) {
        notificationService.markAsRead(userDetails.getId(), id);
        return ResponseEntity.ok(Map.of("message", "Notification marked as read"));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        long count = notificationService.getUnreadCount(userDetails.getId());
        return ResponseEntity.ok(Map.of("count", count));
    }

    // ========== Notification preferences (opt-out por camping) ==========

    @GetMapping("/notification-preferences")
    public ResponseEntity<List<NotificationPreferenceDto>> getNotificationPreferences(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(notificationService.getPreferences(userDetails.getId()));
    }

    @PutMapping("/notification-preferences/{campingId}")
    public ResponseEntity<NotificationPreferenceDto> updateNotificationPreference(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long campingId,
            @Valid @RequestBody UpdateNotificationPreferenceRequest request) {
        return ResponseEntity.ok(notificationService.setPreference(
                userDetails.getId(), campingId, request.getPushEnabled()));
    }

    // ========== Push devices ==========

    @GetMapping("/push-devices")
    public ResponseEntity<List<PushDeviceDto>> getPushDevices(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(pushDeviceService.getDevices(userDetails.getId()));
    }

    @PostMapping("/push-devices")
    public ResponseEntity<PushDeviceDto> registerPushDevice(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody RegisterPushDeviceRequest request) {
        PushDeviceDto device = pushDeviceService.registerDevice(
                userDetails.getId(), request.getDeviceToken(), request.getPlatform());
        return ResponseEntity.status(HttpStatus.CREATED).body(device);
    }

    @DeleteMapping("/push-devices/{id}")
    public ResponseEntity<?> removePushDevice(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id) {
        pushDeviceService.removeDevice(userDetails.getId(), id);
        return ResponseEntity.ok(Map.of("message", "Dispositivo eliminado"));
    }

    // ========== Service Reservations ==========

    @GetMapping("/reservations")
    public ResponseEntity<List<ServiceReservationDto>> getMyReservations(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(serviceReservationService.getCamperReservations(userDetails.getId()));
    }

    @PostMapping("/reservations")
    public ResponseEntity<ServiceReservationDto> createReservation(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody ServiceReservationRequest request) {
        return ResponseEntity.ok(serviceReservationService.createReservation(userDetails.getId(), request));
    }

    @DeleteMapping("/reservations/{id}")
    public ResponseEntity<?> cancelReservation(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id) {
        serviceReservationService.cancelReservation(userDetails.getId(), id);
        return ResponseEntity.ok(Map.of("message", "Reserva cancelada"));
    }
}
