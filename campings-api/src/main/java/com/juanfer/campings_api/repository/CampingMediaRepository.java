package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.CampingMedia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampingMediaRepository extends JpaRepository<CampingMedia, Long> {
    List<CampingMedia> findByCampingIdOrderBySortOrderAsc(Long campingId);
}
