package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.CampingSeason;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampingSeasonRepository extends JpaRepository<CampingSeason, Long> {
    List<CampingSeason> findByCampingId(Long campingId);
}
