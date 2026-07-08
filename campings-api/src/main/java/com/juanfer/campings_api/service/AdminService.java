package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.request.ServiceCatalogRequest;
import com.juanfer.campings_api.dto.response.AdminCampingDto;
import com.juanfer.campings_api.dto.response.AdminServiceCatalogDto;
import com.juanfer.campings_api.dto.response.AdminStatsDto;
import com.juanfer.campings_api.dto.response.AdminUserDto;
import com.juanfer.campings_api.exception.AccessForbiddenException;
import com.juanfer.campings_api.exception.ResourceNotFoundException;
import com.juanfer.campings_api.model.Camping;
import com.juanfer.campings_api.model.CampingProfile;
import com.juanfer.campings_api.model.ServiceCatalog;
import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.dto.response.PageResponse;
import com.juanfer.campings_api.model.enums.UserRole;
import com.juanfer.campings_api.repository.*;
import com.juanfer.campings_api.repository.spec.CampingSpecifications;
import com.juanfer.campings_api.repository.spec.UserSpecifications;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Lógica de negocio del panel de administración (rol ADMIN). Cubre métricas
 * globales, gestión de usuarios (bloqueo y rol), moderación de campings
 * (activar/desactivar) y administración del catálogo global de servicios.
 *
 * Un administrador no puede bloquearse ni cambiarse el rol a sí mismo, para
 * evitar dejar la plataforma sin acceso administrativo.
 */
@Service
public class AdminService {

    @Autowired private UserRepository userRepository;
    @Autowired private CamperProfileRepository camperProfileRepository;
    @Autowired private CampingRepository campingRepository;
    @Autowired private CampingProfileRepository campingProfileRepository;
    @Autowired private CampingServiceRepository campingServiceRepository;
    @Autowired private ActivityRepository activityRepository;
    @Autowired private ServiceCatalogRepository serviceCatalogRepository;
    @Autowired private StayRepository stayRepository;
    @Autowired private ServiceReservationRepository serviceReservationRepository;

    // ====================================================================
    // Métricas
    // ====================================================================

    @Transactional(readOnly = true)
    public AdminStatsDto getStats() {
        List<User> users = userRepository.findAll();
        long campers = users.stream().filter(u -> u.getRole() == UserRole.CAMPER).count();
        long managers = users.stream().filter(u -> u.getRole() == UserRole.CAMPING).count();
        long admins = users.stream().filter(u -> u.getRole() == UserRole.ADMIN).count();
        long blocked = users.stream().filter(User::isBlocked).count();

        long activeCampings = campingRepository.findByIsActiveTrue().size();
        long totalCampings = campingRepository.count();

        return AdminStatsDto.builder()
                .totalUsers(users.size())
                .campers(campers)
                .managers(managers)
                .admins(admins)
                .blockedUsers(blocked)
                .totalCampings(totalCampings)
                .activeCampings(activeCampings)
                .inactiveCampings(totalCampings - activeCampings)
                .totalStays(stayRepository.count())
                .totalActivities(activityRepository.count())
                .totalServiceReservations(serviceReservationRepository.count())
                .build();
    }

    // ====================================================================
    // Usuarios
    // ====================================================================

    @Transactional(readOnly = true)
    public PageResponse<AdminUserDto> listUsers(String search, UserRole role, Pageable pageable) {
        Page<User> page = userRepository.findAll(UserSpecifications.adminList(search, role), pageable);
        List<AdminUserDto> content = page.getContent().stream()
                .map(this::toUserDto)
                .collect(Collectors.toList());
        return PageResponse.of(page, content);
    }

    @Transactional
    public AdminUserDto setUserBlocked(Long adminId, Long userId, boolean blocked) {
        if (adminId.equals(userId)) {
            throw new AccessForbiddenException("No puedes bloquear tu propia cuenta");
        }
        User user = requireUser(userId);
        user.setBlocked(blocked);
        return toUserDto(userRepository.save(user));
    }

    @Transactional
    public AdminUserDto changeUserRole(Long adminId, Long userId, UserRole role) {
        if (adminId.equals(userId)) {
            throw new AccessForbiddenException("No puedes cambiar tu propio rol");
        }
        User user = requireUser(userId);
        user.setRole(role);
        return toUserDto(userRepository.save(user));
    }

    // ====================================================================
    // Campings (moderación)
    // ====================================================================

    @Transactional(readOnly = true)
    public PageResponse<AdminCampingDto> listCampings(String search, Boolean active, Pageable pageable) {
        Page<Camping> page = campingRepository.findAll(
                CampingSpecifications.adminModeration(search, active), pageable);
        List<AdminCampingDto> content = page.getContent().stream()
                .map(this::toCampingDto)
                .collect(Collectors.toList());
        return PageResponse.of(page, content);
    }

    @Transactional
    public AdminCampingDto setCampingActive(Long campingId, boolean active) {
        Camping camping = campingRepository.findById(campingId)
                .orElseThrow(() -> new ResourceNotFoundException("Camping no encontrado"));
        camping.setActive(active);
        return toCampingDto(campingRepository.save(camping));
    }

    // ====================================================================
    // Catálogo de servicios
    // ====================================================================

    @Transactional(readOnly = true)
    public List<AdminServiceCatalogDto> listServiceCatalog() {
        return serviceCatalogRepository.findAll().stream()
                .sorted(Comparator.comparing(ServiceCatalog::getId))
                .map(this::toServiceDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public AdminServiceCatalogDto createService(ServiceCatalogRequest request) {
        serviceCatalogRepository.findByName(request.getName().trim()).ifPresent(s -> {
            throw new IllegalArgumentException("Ya existe un servicio con ese nombre");
        });
        ServiceCatalog service = ServiceCatalog.builder()
                .name(request.getName().trim())
                .description(request.getDescription())
                .icon(request.getIcon())
                .isActive(request.getActive() == null || request.getActive())
                .build();
        return toServiceDto(serviceCatalogRepository.save(service));
    }

    @Transactional
    public AdminServiceCatalogDto updateService(Long serviceId, ServiceCatalogRequest request) {
        ServiceCatalog service = serviceCatalogRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));

        String newName = request.getName().trim();
        // Evita colisión de nombre con otra entrada distinta del catálogo.
        serviceCatalogRepository.findByName(newName)
                .filter(other -> !other.getId().equals(serviceId))
                .ifPresent(s -> {
                    throw new IllegalArgumentException("Ya existe un servicio con ese nombre");
                });

        service.setName(newName);
        service.setDescription(request.getDescription());
        service.setIcon(request.getIcon());
        if (request.getActive() != null) {
            service.setActive(request.getActive());
        }
        return toServiceDto(serviceCatalogRepository.save(service));
    }

    @Transactional
    public AdminServiceCatalogDto setServiceActive(Long serviceId, boolean active) {
        ServiceCatalog service = serviceCatalogRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));
        service.setActive(active);
        return toServiceDto(serviceCatalogRepository.save(service));
    }

    // ====================================================================
    // Helpers
    // ====================================================================

    private User requireUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
    }

    private AdminUserDto toUserDto(User user) {
        String displayName = null;
        int managedCampings = 0;
        if (user.getRole() == UserRole.CAMPER) {
            displayName = camperProfileRepository.findByUserId(user.getId())
                    .map(p -> (safe(p.getFirstName()) + " " + safe(p.getLastName())).trim())
                    .filter(s -> !s.isEmpty())
                    .orElse(null);
        } else if (user.getRole() == UserRole.CAMPING) {
            managedCampings = campingProfileRepository.findByUserId(user.getId()).size();
        }

        return AdminUserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .role(user.getRole().name())
                .displayName(displayName)
                .emailVerified(user.isEmailVerified())
                .blocked(user.isBlocked())
                .managedCampingsCount(managedCampings)
                .createdAt(user.getCreatedAt())
                .build();
    }

    private AdminCampingDto toCampingDto(Camping camping) {
        String ownerEmail = campingProfileRepository.findByCampingId(camping.getId()).stream()
                .sorted(Comparator.comparing(CampingProfile::isOwner).reversed())
                .map(p -> p.getUser().getEmail())
                .findFirst()
                .orElse(null);

        return AdminCampingDto.builder()
                .id(camping.getId())
                .name(camping.getName())
                .category(camping.getCategory())
                .campingType(camping.getCampingType() != null ? camping.getCampingType().name() : null)
                .city(camping.getAddress() != null ? camping.getAddress().getCity() : null)
                .province(camping.getAddress() != null ? camping.getAddress().getProvince() : null)
                .active(camping.isActive())
                .ownerEmail(ownerEmail)
                .servicesCount(campingServiceRepository.findByCampingId(camping.getId()).size())
                .activitiesCount(activityRepository.findByCampingId(camping.getId()).size())
                .createdAt(camping.getCreatedAt())
                .build();
    }

    private AdminServiceCatalogDto toServiceDto(ServiceCatalog service) {
        return AdminServiceCatalogDto.builder()
                .id(service.getId())
                .name(service.getName())
                .description(service.getDescription())
                .icon(service.getIcon())
                .active(service.isActive())
                .build();
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}
