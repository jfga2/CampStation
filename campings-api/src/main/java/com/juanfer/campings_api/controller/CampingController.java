package com.juanfer.campings_api.controller;

import com.juanfer.campings_api.dto.request.CampingFilter;
import com.juanfer.campings_api.dto.response.ActivityDto;
import com.juanfer.campings_api.dto.response.CampingDetailDto;
import com.juanfer.campings_api.dto.response.CampingListDto;
import com.juanfer.campings_api.dto.response.PageResponse;
import com.juanfer.campings_api.model.enums.CampingType;
import com.juanfer.campings_api.service.ActivityService;
import com.juanfer.campings_api.service.CampingQueryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/public/campings")
@Tag(name = "Catálogo público", description = "Listado, búsqueda y detalle de campings (sin autenticación)")
public class CampingController {

    @Autowired
    private CampingQueryService campingQueryService;

    @Autowired
    private ActivityService activityService;

    @Operation(summary = "Listar campings con filtros y paginación",
            description = "Catálogo de campings activos. Admite filtros (texto, provincia, ciudad, "
                    + "tipo, categoría, rango de precio, servicios) y paginación/ordenación estándar "
                    + "(page, size, sort).")
    @GetMapping
    public ResponseEntity<PageResponse<CampingListDto>> getCampings(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String province,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer category,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) List<String> services,
            @PageableDefault(size = 12, sort = "name") Pageable pageable) {

        CampingFilter filter = new CampingFilter(
                q, province, city, parseType(type), category, minPrice, maxPrice, services);
        return ResponseEntity.ok(campingQueryService.searchCampings(filter, pageable));
    }

    @Operation(summary = "Detalle de un camping")
    @GetMapping("/{id}")
    public ResponseEntity<CampingDetailDto> getCampingDetail(@PathVariable Long id) {
        return ResponseEntity.ok(campingQueryService.getCampingDetail(id));
    }

    @Operation(summary = "Actividades públicas de un camping")
    @GetMapping("/{id}/activities")
    public ResponseEntity<List<ActivityDto>> getCampingActivities(@PathVariable Long id) {
        return ResponseEntity.ok(activityService.getCampingActivities(id, null));
    }

    /** Convierte el tipo recibido como texto a enum, ignorando valores no válidos. */
    private CampingType parseType(String type) {
        if (type == null || type.isBlank()) {
            return null;
        }
        try {
            return CampingType.valueOf(type.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }
}
