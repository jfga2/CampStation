package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.ActivityRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityRegistrationRepository extends JpaRepository<ActivityRegistration, Long> {
    List<ActivityRegistration> findByActivityId(Long activityId);
    List<ActivityRegistration> findByCamperUserId(Long camperUserId);
    List<ActivityRegistration> findByStayId(Long stayId);
}
