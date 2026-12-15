
package com.jeevcare.jeevcare.service;

import com.jeevcare.jeevcare.entity.AppNotification;
import com.jeevcare.jeevcare.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<AppNotification> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount() {
        return notificationRepository.countByIsReadFalse();
    }

    @Transactional
    public AppNotification createNotification(
            String type,
            String title,
            String message,
            String relatedEntityType,
            Long relatedEntityId) {

        AppNotification notification = new AppNotification();
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRelatedEntityType(relatedEntityType);
        notification.setRelatedEntityId(relatedEntityId);

        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAsRead(Long id) {
        AppNotification notification = notificationRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Notification not found: " + id));

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead() {
        List<AppNotification> notifications =
                notificationRepository.findAllByOrderByCreatedAtDesc();

        notifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(notifications);
    }
}
