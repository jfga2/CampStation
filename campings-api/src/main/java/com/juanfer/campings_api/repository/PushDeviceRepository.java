package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.PushDevice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PushDeviceRepository extends JpaRepository<PushDevice, Long> {
    List<PushDevice> findByUserId(Long userId);
    List<PushDevice> findByUserIdAndIsActiveTrue(Long userId);
    Optional<PushDevice> findByUserIdAndDeviceToken(Long userId, String deviceToken);
}
