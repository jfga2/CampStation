package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.Stay;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StayRepository extends JpaRepository<Stay, Long> {
    List<Stay> findByCampingId(Long campingId);
    List<Stay> findByCamperUserId(Long camperUserId);

    Page<Stay> findByCampingId(Long campingId, Pageable pageable);
}
