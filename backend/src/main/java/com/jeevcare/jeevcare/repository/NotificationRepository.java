
package com.jeevcare.jeevcare.repository;

import com.jeevcare.jeevcare.entity.AppNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository
        extends JpaRepository<AppNotification, Long> {

    List<AppNotification> findAllByOrderByCreatedAtDesc();

    long countByIsReadFalse();
}
