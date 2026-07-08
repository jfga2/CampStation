package com.juanfer.campings_api.controller;

import com.juanfer.campings_api.dto.request.ServiceCatalogRequest;
import com.juanfer.campings_api.dto.request.UpdateUserRoleRequest;
import com.juanfer.campings_api.dto.response.AdminCampingDto;
import com.juanfer.campings_api.dto.response.AdminServiceCatalogDto;
import com.juanfer.campings_api.dto.response.AdminStatsDto;
import com.juanfer.campings_api.dto.response.AdminUserDto;
import com.juanfer.campings_api.dto.response.PageResponse;
import com.juanfer.campings_api.model.enums.UserRole;
import com.juanfer.campings_api.security.UserDetailsImpl;
import com.juanfer.campings_api.service.AdminService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * API del panel de administración. Todos los endpoints requieren rol ADMIN.
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Administración", description = "Métricas, gestión de usuarios, moderación de campings y catálogo (rol ADMIN)")
public class AdminController {

    @Autowired
    private AdminService adminService;

    // ========== Métricas ==========

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDto> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    // ========== Usuarios ==========

    @GetMapping("/users")
    public ResponseEntity<PageResponse<AdminUserDto>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UserRole role,
            @PageableDefault(size = 20, sort = "id") Pageable pageable) {
        return ResponseEntity.ok(adminService.listUsers(search, role, pageable));
    }

    @PutMapping("/users/{userId}/block")
    public ResponseEntity<AdminUserDto> blockUser(
            @AuthenticationPrincipal UserDetailsImpl admin,
            @PathVariable Long userId) {
        return ResponseEntity.ok(adminService.setUserBlocked(admin.getId(), userId, true));
    }

    @PutMapping("/users/{userId}/unblock")
    public ResponseEntity<AdminUserDto> unblockUser(
            @AuthenticationPrincipal UserDetailsImpl admin,
            @PathVariable Long userId) {
        return ResponseEntity.ok(adminService.setUserBlocked(admin.getId(), userId, false));
    }

    @PutMapping("/users/{userId}/role")
    public ResponseEntity<AdminUserDto> changeUserRole(
            @AuthenticationPrincipal UserDetailsImpl admin,
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserRoleRequest request) {
        return ResponseEntity.ok(adminService.changeUserRole(admin.getId(), userId, request.getRole()));
    }

    // ========== Campings (moderación) ==========

    @GetMapping("/campings")
    public ResponseEntity<PageResponse<AdminCampingDto>> getCampings(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active,
            @PageableDefault(size = 20, sort = "id") Pageable pageable) {
        return ResponseEntity.ok(adminService.listCampings(search, active, pageable));
    }

    @PutMapping("/campings/{campingId}/activate")
    public ResponseEntity<AdminCampingDto> activateCamping(@PathVariable Long campingId) {
        return ResponseEntity.ok(adminService.setCampingActive(campingId, true));
    }

    @PutMapping("/campings/{campingId}/deactivate")
    public ResponseEntity<AdminCampingDto> deactivateCamping(@PathVariable Long campingId) {
        return ResponseEntity.ok(adminService.setCampingActive(campingId, false));
    }

    // ========== Catálogo de servicios ==========

    @GetMapping("/service-catalog")
    public ResponseEntity<List<AdminServiceCatalogDto>> getServiceCatalog() {
        return ResponseEntity.ok(adminService.listServiceCatalog());
    }

    @PostMapping("/service-catalog")
    public ResponseEntity<AdminServiceCatalogDto> createService(
            @Valid @RequestBody ServiceCatalogRequest request) {
        AdminServiceCatalogDto created = adminService.createService(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/service-catalog/{serviceId}")
    public ResponseEntity<AdminServiceCatalogDto> updateService(
            @PathVariable Long serviceId,
            @Valid @RequestBody ServiceCatalogRequest request) {
        return ResponseEntity.ok(adminService.updateService(serviceId, request));
    }

    @PutMapping("/service-catalog/{serviceId}/activate")
    public ResponseEntity<AdminServiceCatalogDto> activateService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(adminService.setServiceActive(serviceId, true));
    }

    @PutMapping("/service-catalog/{serviceId}/deactivate")
    public ResponseEntity<AdminServiceCatalogDto> deactivateService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(adminService.setServiceActive(serviceId, false));
    }
}
