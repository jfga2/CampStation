package com.juanfer.campings_api.repository.spec;

import com.juanfer.campings_api.dto.request.CampingFilter;
import com.juanfer.campings_api.model.AccommodationType;
import com.juanfer.campings_api.model.Camping;
import com.juanfer.campings_api.model.CampingService;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/**
 * Specifications (JPA Criteria) para consultar campings con filtros dinámicos
 * a nivel de base de datos, de modo que la paginación cuente y recorte sobre el
 * conjunto ya filtrado y no en memoria.
 */
public final class CampingSpecifications {

    private CampingSpecifications() {
    }

    /**
     * Catálogo público: solo campings activos, con los filtros de {@link CampingFilter}.
     */
    public static Specification<Camping> publicCatalog(CampingFilter f) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("isActive")));

            if (f != null) {
                if (StringUtils.hasText(f.q())) {
                    String like = "%" + f.q().toLowerCase().trim() + "%";
                    predicates.add(cb.or(
                            cb.like(cb.lower(root.get("name")), like),
                            cb.like(cb.lower(root.get("address").get("city")), like),
                            cb.like(cb.lower(root.get("address").get("province")), like)));
                }
                if (StringUtils.hasText(f.province())) {
                    predicates.add(cb.equal(cb.lower(root.get("address").get("province")),
                            f.province().toLowerCase().trim()));
                }
                if (StringUtils.hasText(f.city())) {
                    predicates.add(cb.equal(cb.lower(root.get("address").get("city")),
                            f.city().toLowerCase().trim()));
                }
                if (f.type() != null) {
                    predicates.add(cb.equal(root.get("campingType"), f.type()));
                }
                if (f.category() != null) {
                    predicates.add(cb.equal(root.get("category"), f.category()));
                }
                if (f.minPrice() != null || f.maxPrice() != null) {
                    Subquery<Long> sub = query.subquery(Long.class);
                    Root<AccommodationType> at = sub.from(AccommodationType.class);
                    sub.select(at.get("id"));
                    List<Predicate> atPredicates = new ArrayList<>();
                    atPredicates.add(cb.equal(at.get("camping"), root));
                    atPredicates.add(cb.isNotNull(at.get("minPrice")));
                    if (f.minPrice() != null) {
                        atPredicates.add(cb.greaterThanOrEqualTo(at.get("minPrice"), f.minPrice()));
                    }
                    if (f.maxPrice() != null) {
                        atPredicates.add(cb.lessThanOrEqualTo(at.get("minPrice"), f.maxPrice()));
                    }
                    sub.where(atPredicates.toArray(new Predicate[0]));
                    predicates.add(cb.exists(sub));
                }
                if (f.services() != null) {
                    for (String service : f.services()) {
                        if (!StringUtils.hasText(service)) {
                            continue;
                        }
                        // El camping debe ofrecer TODOS los servicios pedidos: un EXISTS por servicio.
                        Subquery<Long> sub = query.subquery(Long.class);
                        Root<CampingService> cs = sub.from(CampingService.class);
                        sub.select(cs.get("id"));
                        sub.where(
                                cb.equal(cs.get("camping"), root),
                                cb.isTrue(cs.get("isActive")),
                                cb.equal(cb.lower(cs.get("serviceCatalog").get("name")),
                                        service.toLowerCase().trim()));
                        predicates.add(cb.exists(sub));
                    }
                }
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    /**
     * Moderación (admin): todos los campings, con búsqueda por nombre y filtro
     * opcional por estado activo.
     */
    public static Specification<Camping> adminModeration(String search, Boolean active) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (active != null) {
                predicates.add(cb.equal(root.get("isActive"), active));
            }
            if (StringUtils.hasText(search)) {
                predicates.add(cb.like(cb.lower(root.get("name")),
                        "%" + search.toLowerCase().trim() + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
