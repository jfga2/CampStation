package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.NotificationRecipient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRecipientRepository extends JpaRepository<NotificationRecipient, Long> {
    List<NotificationRecipient> findByUserId(Long userId);
    List<NotificationRecipient> findByNotificationId(Long notificationId);
}
