package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.CampingProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CampingProfileRepository extends JpaRepository<CampingProfile, Long> {
    List<CampingProfile> findByUserId(Long userId);
    List<CampingProfile> findByCampingId(Long campingId);
    Optional<CampingProfile> findByUserIdAndCampingId(Long userId, Long campingId);
}
