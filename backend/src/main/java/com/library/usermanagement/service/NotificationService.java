package com.library.usermanagement.service;

import com.library.usermanagement.model.Notification;
import com.library.usermanagement.model.Notification.NotificationType;
import com.library.usermanagement.model.User;
import com.library.usermanagement.repository.NotificationRepository;
import com.library.usermanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    // ── Send a notification to a specific user ───────────────────
    public Notification sendNotification(User user, String title,
                                         String message, NotificationType type) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setRead(false);
        return notificationRepository.save(notification);
    }

    // ── Send notification by user ID ─────────────────────────────
    public Notification sendNotificationToUserId(Long userId, String title,
                                                  String message, NotificationType type) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        return sendNotification(user, title, message, type);
    }

    // ── Get all notifications for a user ─────────────────────────
    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    // ── Get only unread notifications for a user ─────────────────
    public List<Notification> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
    }

    // ── Count unread notifications ───────────────────────────────
    public long countUnread(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    // ── Mark a single notification as read ───────────────────────
    public Notification markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException(
                        "Notification not found: " + notificationId));
        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    // ── Mark ALL notifications for a user as read ────────────────
    public void markAllAsRead(Long userId) {
        List<Notification> unread =
                notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }

    // ── Delete a notification ────────────────────────────────────
    public void deleteNotification(Long notificationId) {
        notificationRepository.deleteById(notificationId);
    }

    // ── Broadcast to all users (Admin utility) ───────────────────
    public void broadcastToAll(String title, String message, NotificationType type) {
        List<User> allUsers = userRepository.findAll();
        allUsers.forEach(user -> sendNotification(user, title, message, type));
    }
}
