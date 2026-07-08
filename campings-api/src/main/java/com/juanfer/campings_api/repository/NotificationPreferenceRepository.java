package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.NotificationPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationPreferenceRepository extends JpaRepository<NotificationPreference, Long> {
    Optional<NotificationPreference> findByUserIdAndCampingId(Long userId, Long campingId);
    List<NotificationPreference> findByUserId(Long userId);
}
