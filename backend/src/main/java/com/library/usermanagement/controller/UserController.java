package com.library.usermanagement.controller;

import com.library.usermanagement.dto.ApiResponse;
import com.library.usermanagement.dto.UpdateUserRequest;
import com.library.usermanagement.dto.UserResponse;
import com.library.usermanagement.model.Notification;
import com.library.usermanagement.service.AuthService;
import com.library.usermanagement.service.NotificationService;
import com.library.usermanagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private AuthService authService;

    @Autowired
    private NotificationService notificationService;

    // ── GET own profile ────────────────────────────────────────────
    /**
     * GET /api/users/me
     * Returns the currently logged-in user's profile
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getMyProfile() {
        try {
            String email = authService.getCurrentUserEmail();
            UserResponse user = userService.getUserByEmail(email);
            return ResponseEntity.ok(ApiResponse.ok("Profile retrieved", user));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── UPDATE own profile ─────────────────────────────────────────
    /**
     * PUT /api/users/me
     * Users can update their own firstName, lastName, phoneNumber, studentId
     * They CANNOT change their own role or status
     */
    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> updateMyProfile(
            @RequestBody UpdateUserRequest request) {
        try {
            String email = authService.getCurrentUserEmail();
            UserResponse currentUser = userService.getUserByEmail(email);
            // false = not admin, so role/status changes are ignored
            UserResponse updated = userService.updateUser(currentUser.getId(), request, false);
            return ResponseEntity.ok(ApiResponse.ok("Profile updated", updated));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── GET my notifications ───────────────────────────────────────
    /**
     * GET /api/users/me/notifications
     */
    @GetMapping("/me/notifications")
    public ResponseEntity<ApiResponse<List<Notification>>> getMyNotifications() {
        try {
            String email = authService.getCurrentUserEmail();
            UserResponse user = userService.getUserByEmail(email);
            List<Notification> notifications =
                    notificationService.getUserNotifications(user.getId());
            return ResponseEntity.ok(ApiResponse.ok("Notifications retrieved", notifications));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── GET unread notification count ──────────────────────────────
    /**
     * GET /api/users/me/notifications/unread-count
     */
    @GetMapping("/me/notifications/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount() {
        String email = authService.getCurrentUserEmail();
        UserResponse user = userService.getUserByEmail(email);
        long count = notificationService.countUnread(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Unread count", count));
    }

    // ── MARK notification as read ──────────────────────────────────
    /**
     * PUT /api/users/me/notifications/{notificationId}/read
     */
    @PutMapping("/me/notifications/{notificationId}/read")
    public ResponseEntity<ApiResponse<Notification>> markAsRead(
            @PathVariable Long notificationId) {
        try {
            Notification notification = notificationService.markAsRead(notificationId);
            return ResponseEntity.ok(ApiResponse.ok("Marked as read", notification));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── MARK ALL as read ───────────────────────────────────────────
    /**
     * PUT /api/users/me/notifications/read-all
     */
    @PutMapping("/me/notifications/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead() {
        String email = authService.getCurrentUserEmail();
        UserResponse user = userService.getUserByEmail(email);
        notificationService.markAllAsRead(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("All notifications marked as read", null));
    }
}
