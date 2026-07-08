package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.response.NotificationDto;
import com.juanfer.campings_api.dto.response.NotificationPreferenceDto;
import com.juanfer.campings_api.exception.ResourceNotFoundException;
import com.juanfer.campings_api.model.Camping;
import com.juanfer.campings_api.model.NotificationPreference;
import com.juanfer.campings_api.model.NotificationRecipient;
import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.repository.CampingRepository;
import com.juanfer.campings_api.repository.NotificationPreferenceRepository;
import com.juanfer.campings_api.repository.NotificationRecipientRepository;
import com.juanfer.campings_api.repository.StayRepository;
import com.juanfer.campings_api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    @Autowired private NotificationRecipientRepository recipientRepository;
    @Autowired private NotificationPreferenceRepository preferenceRepository;
    @Autowired private StayRepository stayRepository;
    @Autowired private CampingRepository campingRepository;
    @Autowired private UserRepository userRepository;

    // ====================================================================
    // Notificaciones recibidas
    // ====================================================================

    @Transactional(readOnly = true)
    public List<NotificationDto> getCamperNotifications(Long userId) {
        return recipientRepository.findByUserId(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(Long userId, Long recipientId) {
        NotificationRecipient recipient = recipientRepository.findById(recipientId)
                .filter(r -> r.getUser().getId().equals(userId))
                .orElseThrow(() -> new RuntimeException("Notification not found or access denied"));

        if (recipient.getReadAt() == null) {
            recipient.setReadAt(LocalDateTime.now());
            recipientRepository.save(recipient);
        }
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return recipientRepository.findByUserId(userId).stream()
                .filter(r -> r.getReadAt() == null)
                .count();
    }

    // ====================================================================
    // Preferencias de notificación (opt-out por camping)
    // ====================================================================

    /**
     * Preferencias del campista para cada camping con el que tiene relación
     * (estancias o notificaciones recibidas). Por defecto, las notificaciones
     * están activadas mientras no exista una preferencia que las desactive.
     */
    @Transactional(readOnly = true)
    public List<NotificationPreferenceDto> getPreferences(Long userId) {
        Map<Long, Camping> relatedCampings = new LinkedHashMap<>();

        stayRepository.findByCamperUserId(userId)
                .forEach(s -> relatedCampings.putIfAbsent(s.getCamping().getId(), s.getCamping()));
        recipientRepository.findByUserId(userId).forEach(r -> {
            Camping camping = r.getNotification().getCamping();
            relatedCampings.putIfAbsent(camping.getId(), camping);
        });

        Map<Long, Boolean> enabledByCamping = preferenceRepository.findByUserId(userId).stream()
                .collect(Collectors.toMap(p -> p.getCamping().getId(),
                        NotificationPreference::isPushEnabled));

        return relatedCampings.values().stream()
                .map(camping -> NotificationPreferenceDto.builder()
                        .campingId(camping.getId())
                        .campingName(camping.getName())
                        .pushEnabled(enabledByCamping.getOrDefault(camping.getId(), true))
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public NotificationPreferenceDto setPreference(Long userId, Long campingId, boolean pushEnabled) {
        Camping camping = campingRepository.findById(campingId)
                .orElseThrow(() -> new ResourceNotFoundException("Camping no encontrado"));

        NotificationPreference preference = preferenceRepository
                .findByUserIdAndCampingId(userId, campingId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
                    return NotificationPreference.builder()
                            .user(user)
                            .camping(camping)
                            .build();
                });

        preference.setPushEnabled(pushEnabled);
        preference.setOptedOutAt(pushEnabled ? null : LocalDateTime.now());
        preferenceRepository.save(preference);

        return NotificationPreferenceDto.builder()
                .campingId(campingId)
                .campingName(camping.getName())
                .pushEnabled(pushEnabled)
                .build();
    }

    // ====================================================================
    // Helpers
    // ====================================================================

    private NotificationDto toDto(NotificationRecipient recipient) {
        return NotificationDto.builder()
                .id(recipient.getId())
                .notificationId(recipient.getNotification().getId())
                .campingName(recipient.getNotification().getCamping().getName())
                .title(recipient.getNotification().getTitle())
                .body(recipient.getNotification().getBody())
                .sentAt(recipient.getNotification().getSentAt())
                .readAt(recipient.getReadAt())
                .build();
    }
}
