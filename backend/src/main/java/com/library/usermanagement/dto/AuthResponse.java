package com.library.usermanagement.dto;

import com.library.usermanagement.model.User;

public class AuthResponse {

    private String token;
    private String type = "Bearer";
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private User.Role role;

    // ── Constructor ───────────────────────────────────────────────
    public AuthResponse() {}

    public AuthResponse(String token, Long id, String email,
                        String firstName, String lastName, User.Role role) {
        this.token = token;
        this.id = id;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
    }

    // ── Getters ───────────────────────────────────────────────────
    public String getToken() { return token; }
    public String getType() { return type; }
    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public User.Role getRole() { return role; }

    // ── Setters ───────────────────────────────────────────────────
    public void setToken(String token) { this.token = token; }
    public void setType(String type) { this.type = type; }
    public void setId(Long id) { this.id = id; }
    public void setEmail(String email) { this.email = email; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setRole(User.Role role) { this.role = role; }
}
