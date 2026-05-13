package com.library.usermanagement.controller;

import com.library.usermanagement.dto.*;
import com.library.usermanagement.service.AuthService;
import com.library.usermanagement.service.FineService;
import com.library.usermanagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fines")
@CrossOrigin(origins = "*")
public class FineController {

    @Autowired private FineService fineService;
    @Autowired private AuthService authService;
    @Autowired private UserService userService;

    // Student: view own fines
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<List<FineResponse>>> getMyFines() {
        try {
            String email = authService.getCurrentUserEmail();
            UserResponse currentUser = userService.getUserByEmail(email);
            List<FineResponse> fines = fineService.getMyFines(currentUser.getId());
            return ResponseEntity.ok(ApiResponse.ok("My fines retrieved", fines));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Admin: search all fines for a user by email
    @GetMapping("/admin/search")
    public ResponseEntity<ApiResponse<List<FineResponse>>> searchByEmail(
            @RequestParam String email) {
        try {
            List<FineResponse> fines = fineService.searchFinesByEmail(email);
            return ResponseEntity.ok(ApiResponse.ok("Fines retrieved for " + email, fines));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Admin: return book by ISBN
    @PostMapping("/admin/return")
    public ResponseEntity<ApiResponse<FineResponse>> returnBook(
            @RequestBody ReturnBookRequest request) {
        try {
            FineResponse response = fineService.returnBookByIsbn(request.getIsbn());
            return ResponseEntity.ok(ApiResponse.ok("Book returned and fine calculated", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Admin: set fine as PAID / PENDING / WAIVED
    @PutMapping("/admin/{fineId}/decision")
    public ResponseEntity<ApiResponse<FineResponse>> updateFineDecision(
            @PathVariable Long fineId,
            @RequestBody FineDecisionRequest request) {
        try {
            FineResponse response = fineService.updateFineStatus(fineId, request.getAction());
            return ResponseEntity.ok(ApiResponse.ok("Fine status updated", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Admin: add damage / loss fine to a user
    @PostMapping("/admin/damage")
    public ResponseEntity<ApiResponse<FineResponse>> createDamageFine(
            @RequestBody DamageFineRequest request) {
        try {
            FineResponse response = fineService.createDamageFine(request);
            return ResponseEntity.ok(ApiResponse.ok("Fine added to user", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Admin: create manual fine (existing)
    @PostMapping("/admin/manual")
    public ResponseEntity<ApiResponse<FineResponse>> createManualFine(
            @RequestBody ManualFineRequest request) {
        try {
            FineResponse response = fineService.createManualFine(request);
            return ResponseEntity.ok(ApiResponse.ok("Manual fine created", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}