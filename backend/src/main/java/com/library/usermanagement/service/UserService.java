package com.library.usermanagement.service;

import com.library.usermanagement.dto.RegisterRequest;
import com.library.usermanagement.dto.UpdateUserRequest;
import com.library.usermanagement.dto.UserResponse;
import com.library.usermanagement.model.User;
import com.library.usermanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private NotificationService notificationService;

    // ── CREATE: Register a new user ──────────────────────────────
    public UserResponse createUser(RegisterRequest request, boolean isAdminCreating) {
        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already registered: " + request.getEmail());
        }

        // Check student ID uniqueness if provided
        if (request.getStudentId() != null && !request.getStudentId().isBlank()
                && userRepository.existsByStudentId(request.getStudentId())) {
            throw new RuntimeException("Student ID already exists: " + request.getStudentId());
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setStudentId(request.getStudentId());

        // Only an admin can set the role when creating; default is USER
        if (isAdminCreating && request.getRole() != null) {
            user.setRole(request.getRole());
        } else {
            user.setRole(User.Role.USER);
        }

        User savedUser = userRepository.save(user);

        // Send welcome notification
        notificationService.sendNotification(
                savedUser,
                "Welcome to the Library System!",
                "Hello " + savedUser.getFirstName() + ", your account has been created successfully. " +
                "You can now search for books and manage your borrowings.",
                com.library.usermanagement.model.Notification.NotificationType.SUCCESS
        );

        return UserResponse.fromUser(savedUser);
    }

    // ── READ: Get all users (Admin only) ─────────────────────────
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(UserResponse::fromUser)
                .collect(Collectors.toList());
    }

    // ── READ: Get user by ID ─────────────────────────────────────
    public UserResponse getUserById(Long id) {
        User user = findUserOrThrow(id);
        return UserResponse.fromUser(user);
    }

    // ── READ: Get user by Email ──────────────────────────────────
    public UserResponse getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        return UserResponse.fromUser(user);
    }

    // ── UPDATE: Edit user details ────────────────────────────────
    public UserResponse updateUser(Long id, UpdateUserRequest request, boolean isAdmin) {
        User user = findUserOrThrow(id);

        if (request.getFirstName() != null && !request.getFirstName().isBlank()) {
            user.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null && !request.getLastName().isBlank()) {
            user.setLastName(request.getLastName());
        }
        if (request.getPhoneNumber() != null) {
            user.setPhoneNumber(request.getPhoneNumber());
        }
        if (request.getStudentId() != null) {
            user.setStudentId(request.getStudentId());
        }
        // Only admin can change role and status
        if (isAdmin) {
            if (request.getRole() != null) {
                user.setRole(request.getRole());
            }
            if (request.getStatus() != null) {
                user.setStatus(request.getStatus());
            }
        }

        User updatedUser = userRepository.save(user);

        // Notify user about profile update
        notificationService.sendNotification(
                updatedUser,
                "Profile Updated",
                "Your profile details have been updated successfully.",
                com.library.usermanagement.model.Notification.NotificationType.INFO
        );

        return UserResponse.fromUser(updatedUser);
    }

    // ── DELETE: Remove a user ────────────────────────────────────
    public void deleteUser(Long id) {
        User user = findUserOrThrow(id);
        userRepository.delete(user);
    }

    // ── Helper: find user or throw ───────────────────────────────
    private User findUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    // ── Get users by role ────────────────────────────────────────
    public List<UserResponse> getUsersByRole(User.Role role) {
        return userRepository.findByRole(role)
                .stream()
                .map(UserResponse::fromUser)
                .collect(Collectors.toList());
    }
}
