package com.library.usermanagement.dto;

import com.library.usermanagement.model.User;

public class UserResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String studentId;
    private User.Role role;
    private User.UserStatus status;
    private Double fineAmount;
    private String createdAt;

    // ── Constructor ───────────────────────────────────────────────
    public UserResponse() {}

    // ── Static factory: build from User entity ────────────────────
    public static UserResponse fromUser(User user) {
        UserResponse r = new UserResponse();
        r.id = user.getId();
        r.firstName = user.getFirstName();
        r.lastName = user.getLastName();
        r.email = user.getEmail();
        r.phoneNumber = user.getPhoneNumber();
        r.studentId = user.getStudentId();
        r.role = user.getRole();
        r.status = user.getStatus();
        r.fineAmount = user.getFineAmount() != null ? user.getFineAmount() : 0.0;
        r.createdAt = user.getCreatedAt() != null ? user.getCreatedAt().toString() : null;
        return r;
    }

    // ── Getters ───────────────────────────────────────────────────
    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhoneNumber() { return phoneNumber; }
    public String getStudentId() { return studentId; }
    public User.Role getRole() { return role; }
    public User.UserStatus getStatus() { return status; }
    public Double getFineAmount() { return fineAmount; }
    public String getCreatedAt() { return createdAt; }

    // ── Setters ───────────────────────────────────────────────────
    public void setId(Long id) { this.id = id; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public void setRole(User.Role role) { this.role = role; }
    public void setStatus(User.UserStatus status) { this.status = status; }
    public void setFineAmount(Double fineAmount) { this.fineAmount = fineAmount; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
