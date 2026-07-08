package com.juanfer.campings_api.repository.spec;

import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.model.enums.UserRole;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/** Specifications para listar usuarios en el panel de administración. */
public final class UserSpecifications {

    private UserSpecifications() {
    }

    public static Specification<User> adminList(String search, UserRole role) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (role != null) {
                predicates.add(cb.equal(root.get("role"), role));
            }
            if (StringUtils.hasText(search)) {
                predicates.add(cb.like(cb.lower(root.get("email")),
                        "%" + search.toLowerCase().trim() + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
