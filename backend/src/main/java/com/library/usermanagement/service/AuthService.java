package com.library.usermanagement.service;

import com.library.usermanagement.dto.AuthResponse;
import com.library.usermanagement.dto.LoginRequest;
import com.library.usermanagement.dto.RegisterRequest;
import com.library.usermanagement.dto.UserResponse;
import com.library.usermanagement.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private UserService userService;

    // ── Login: authenticate and return JWT ──────────────────────
    public AuthResponse login(LoginRequest request) {
        // Authenticate with Spring Security
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(), request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Generate JWT token
        String jwt = jwtUtils.generateJwtToken(authentication);

        // Load user details for response
        UserResponse user = userService.getUserByEmail(request.getEmail());

        return new AuthResponse(jwt, user.getId(), user.getEmail(),
                user.getFirstName(), user.getLastName(), user.getRole());
    }

    // ── Register: create user and return JWT ────────────────────
    public AuthResponse register(RegisterRequest request) {
        // Create the user (false = not admin-side creation)
        UserResponse user = userService.createUser(request, false);

        // Auto-login: generate token for the newly registered user
        String jwt = jwtUtils.generateTokenFromEmail(user.getEmail());

        return new AuthResponse(jwt, user.getId(), user.getEmail(),
                user.getFirstName(), user.getLastName(), user.getRole());
    }

    // ── Get currently logged-in user's email ────────────────────
    public String getCurrentUserEmail() {
        Object principal = SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            return ((UserDetails) principal).getUsername();
        }
        return principal.toString();
    }
}
