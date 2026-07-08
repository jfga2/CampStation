package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.CampingService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampingServiceRepository extends JpaRepository<CampingService, Long> {
    List<CampingService> findByCampingId(Long campingId);
}
