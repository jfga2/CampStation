package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.CampingSocialLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampingSocialLinkRepository extends JpaRepository<CampingSocialLink, Long> {
    List<CampingSocialLink> findByCampingId(Long campingId);
}
