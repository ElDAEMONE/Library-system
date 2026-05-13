package com.library.usermanagement.dto;

import com.library.usermanagement.model.User;

public class UpdateUserRequest {

    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String studentId;
    private User.Role role;
    private User.UserStatus status;

    // ── Constructors ──────────────────────────────────────────────
    public UpdateUserRequest() {}

    // ── Getters ───────────────────────────────────────────────────
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhoneNumber() { return phoneNumber; }
    public String getStudentId() { return studentId; }
    public User.Role getRole() { return role; }
    public User.UserStatus getStatus() { return status; }

    // ── Setters ───────────────────────────────────────────────────
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public void setRole(User.Role role) { this.role = role; }
    public void setStatus(User.UserStatus status) { this.status = status; }
}
