package com.library.usermanagement.controller;

import com.library.usermanagement.dto.ApiResponse;
import com.library.usermanagement.dto.RegisterRequest;
import com.library.usermanagement.dto.UpdateUserRequest;
import com.library.usermanagement.dto.UserResponse;
import com.library.usermanagement.model.Notification;
import com.library.usermanagement.service.NotificationService;
import com.library.usermanagement.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ADMIN')")   // All endpoints in this controller require ADMIN
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private NotificationService notificationService;

    // ── GET all users ──────────────────────────────────────────────
    /**
     * GET /api/admin/users
     * Returns list of all users for the admin dashboard
     */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        List<UserResponse> users = userService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.ok("Users retrieved", users));
    }

    // ── GET single user ────────────────────────────────────────────
    /**
     * GET /api/admin/users/{id}
     */
    @GetMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> getUserById(@PathVariable Long id) {
        try {
            UserResponse user = userService.getUserById(id);
            return ResponseEntity.ok(ApiResponse.ok("User found", user));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ── CREATE user (admin side) ───────────────────────────────────
    /**
     * POST /api/admin/users
     * Admin can create users and assign roles
     */
    @PostMapping("/users")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(
            @Valid @RequestBody RegisterRequest request) {
        try {
            UserResponse user = userService.createUser(request, true);
            return ResponseEntity.ok(ApiResponse.ok("User created successfully", user));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── UPDATE user ────────────────────────────────────────────────
    /**
     * PUT /api/admin/users/{id}
     * Admin can update any field including role and status
     */
    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request) {
        try {
            UserResponse updated = userService.updateUser(id, request, true);
            return ResponseEntity.ok(ApiResponse.ok("User updated successfully", updated));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── DELETE user ────────────────────────────────────────────────
    /**
     * DELETE /api/admin/users/{id}
     */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            return ResponseEntity.ok(ApiResponse.ok("User deleted successfully", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── GET admin dashboard stats ──────────────────────────────────
    /**
     * GET /api/admin/stats
     * Returns user count summary for admin dashboard
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardStats() {
        List<UserResponse> allUsers = userService.getAllUsers();
        long adminCount = allUsers.stream()
                .filter(u -> u.getRole().name().equals("ADMIN")).count();
        long userCount = allUsers.stream()
                .filter(u -> u.getRole().name().equals("USER")).count();
        long activeCount = allUsers.stream()
                .filter(u -> u.getStatus().name().equals("ACTIVE")).count();

        Map<String, Object> stats = Map.of(
                "totalUsers", allUsers.size(),
                "adminCount", adminCount,
                "userCount", userCount,
                "activeUsers", activeCount
        );
        return ResponseEntity.ok(ApiResponse.ok("Stats retrieved", stats));
    }

    // ── SEND notification to a user ────────────────────────────────
    /**
     * POST /api/admin/notifications/send
     * Body: { userId, title, message, type }
     */
    @PostMapping("/notifications/send")
    public ResponseEntity<ApiResponse<Notification>> sendNotification(
            @RequestBody Map<String, Object> body) {
        try {
            Long userId = Long.valueOf(body.get("userId").toString());
            String title = body.get("title").toString();
            String message = body.get("message").toString();
            Notification.NotificationType type = Notification.NotificationType.valueOf(
                    body.getOrDefault("type", "INFO").toString());

            Notification notification = notificationService
                    .sendNotificationToUserId(userId, title, message, type);
            return ResponseEntity.ok(ApiResponse.ok("Notification sent", notification));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── BROADCAST notification to ALL users ────────────────────────
    /**
     * POST /api/admin/notifications/broadcast
     * Body: { title, message, type }
     */
    @PostMapping("/notifications/broadcast")
    public ResponseEntity<ApiResponse<Void>> broadcastNotification(
            @RequestBody Map<String, String> body) {
        try {
            String title = body.get("title");
            String message = body.get("message");
            Notification.NotificationType type = Notification.NotificationType.valueOf(
                    body.getOrDefault("type", "INFO"));
            notificationService.broadcastToAll(title, message, type);
            return ResponseEntity.ok(ApiResponse.ok("Broadcast sent to all users", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
