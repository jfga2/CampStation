package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.CamperProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CamperProfileRepository extends JpaRepository<CamperProfile, Long> {
    Optional<CamperProfile> findByUserId(Long userId);
}
