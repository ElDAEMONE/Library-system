package com.library.usermanagement.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    // ── Constructors ──────────────────────────────────────────────
    public LoginRequest() {}

    // ── Getters ───────────────────────────────────────────────────
    public String getEmail() { return email; }
    public String getPassword() { return password; }

    // ── Setters ───────────────────────────────────────────────────
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
}
