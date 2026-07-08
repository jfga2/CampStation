package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.response.PushDeviceDto;
import com.juanfer.campings_api.exception.AccessForbiddenException;
import com.juanfer.campings_api.exception.ResourceNotFoundException;
import com.juanfer.campings_api.model.PushDevice;
import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.model.enums.DevicePlatform;
import com.juanfer.campings_api.repository.PushDeviceRepository;
import com.juanfer.campings_api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Gestión del registro de dispositivos para notificaciones push. Cubre el alta
 * idempotente (por token), el listado y la baja de dispositivos del usuario.
 *
 * <p>El envío efectivo de las push a un proveedor (FCM/APNs) queda fuera del
 * alcance del TFG por requerir credenciales e infraestructura externas; esta
 * capa deja persistido el registro de dispositivos sobre el que se construiría.
 */
@Service
public class PushDeviceService {

    @Autowired private PushDeviceRepository pushDeviceRepository;
    @Autowired private UserRepository userRepository;

    @Transactional
    public PushDeviceDto registerDevice(Long userId, String deviceToken, String platform) {
        PushDevice device = pushDeviceRepository
                .findByUserIdAndDeviceToken(userId, deviceToken)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
                    return PushDevice.builder()
                            .user(user)
                            .deviceToken(deviceToken)
                            .build();
                });

        device.setPlatform(parsePlatform(platform));
        device.setActive(true);
        device.setLastSeenAt(LocalDateTime.now());
        return toDto(pushDeviceRepository.save(device));
    }

    @Transactional(readOnly = true)
    public List<PushDeviceDto> getDevices(Long userId) {
        return pushDeviceRepository.findByUserId(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void removeDevice(Long userId, Long deviceId) {
        PushDevice device = pushDeviceRepository.findById(deviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispositivo no encontrado"));
        if (!device.getUser().getId().equals(userId)) {
            throw new AccessForbiddenException("Este dispositivo no te pertenece");
        }
        pushDeviceRepository.delete(device);
    }

    private DevicePlatform parsePlatform(String platform) {
        if (platform == null || platform.isBlank()) {
            return DevicePlatform.WEB;
        }
        try {
            return DevicePlatform.valueOf(platform.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Plataforma no válida: " + platform);
        }
    }

    private PushDeviceDto toDto(PushDevice device) {
        return PushDeviceDto.builder()
                .id(device.getId())
                .platform(device.getPlatform() != null ? device.getPlatform().name() : null)
                .lastSeenAt(device.getLastSeenAt())
                .active(device.isActive())
                .build();
    }
}
