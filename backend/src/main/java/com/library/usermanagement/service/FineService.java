package com.library.usermanagement.service;

import com.library.usermanagement.dto.DamageFineRequest;
import com.library.usermanagement.dto.FineResponse;
import com.library.usermanagement.dto.ManualFineRequest;
import com.library.usermanagement.model.*;
import com.library.usermanagement.repository.BookRepository;
import com.library.usermanagement.repository.BorrowRecordRepository;
import com.library.usermanagement.repository.FineRepository;
import com.library.usermanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class FineService {

    @Autowired private FineRepository fineRepository;
    @Autowired private BorrowRecordRepository borrowRecordRepository;
    @Autowired private BookRepository bookRepository;
    @Autowired private UserRepository userRepository;

    // ── Sync user.fineAmount = sum of all PENDING fines for that user ──
    private void syncUserFineAmount(User user) {
        List<Fine> pendingFines = fineRepository.findByUserIdAndFineStatus(user.getId(), FineStatus.PENDING);
        double total = pendingFines.stream().mapToDouble(Fine::getAmount).sum();
        user.setFineAmount(total);
        userRepository.save(user);
    }

    public List<FineResponse> getMyFines(Long userId) {
        List<Fine> pending = fineRepository.findByUserIdAndFineStatus(userId, FineStatus.PENDING);

        // For OVERDUE fines on non-returned books, recalculate live so the amount
        // is always up-to-date without waiting for the midnight scheduler.
        for (Fine fine : pending) {
            if (fine.getFineType() == FineType.OVERDUE
                    && fine.getBorrowRecord() != null
                    && fine.getBorrowRecord().getBorrowStatus() != BorrowStatus.RETURNED) {
                fine.getBorrowRecord().recalculateOverdue();
                fine.setAmount(fine.getBorrowRecord().getOverdueAmount());
                // persist the updated values
                borrowRecordRepository.save(fine.getBorrowRecord());
                fineRepository.save(fine);
            }
        }

        // Sync user fine_amount after live recalc
        userRepository.findById(userId).ifPresent(this::syncUserFineAmount);

        return pending.stream().map(FineResponse::fromFine).collect(Collectors.toList());
    }

    // ── Search all fines for a user by their email ────────────────
    public List<FineResponse> searchFinesByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No user found with email: " + email));
        return fineRepository.findByUserIdAndFineStatus(user.getId(), FineStatus.PENDING)
                .stream().map(FineResponse::fromFine).collect(Collectors.toList());
    }

    public FineResponse createManualFine(ManualFineRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new RuntimeException("Book not found"));
        Fine fine = new Fine();
        fine.setUser(user);
        fine.setBook(book);
        fine.setFineType(FineType.MANUAL);
        fine.setAmount(request.getAmount());
        fine.setReason(request.getReason());
        fine.setNote(request.getNote());
        fine.setFineStatus(FineStatus.PENDING);
        Fine saved = fineRepository.save(fine);
        syncUserFineAmount(user);
        return FineResponse.fromFine(saved);
    }

    // ── Admin adds a damage / loss fine ───────────────────────────
    // Cancels any existing PENDING overdue fine for the same borrow record
    // so only the new admin-set fine remains active.
    public FineResponse createDamageFine(DamageFineRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found: " + request.getUserId()));

        // Cancel the existing PENDING overdue fine tied to this borrow record (if any)
        if (request.getBorrowRecordId() != null) {
            fineRepository.findByBorrowRecordId(request.getBorrowRecordId()).ifPresent(existing -> {
                if (existing.getFineStatus() == FineStatus.PENDING) {
                    existing.setFineStatus(FineStatus.WAIVED);
                    existing.setNote(existing.getNote() + " | Replaced by admin damage fine");
                    fineRepository.save(existing);
                }
            });
        }

        Fine fine = new Fine();
        fine.setUser(user);
        fine.setFineType(FineType.MANUAL);
        fine.setAmount(request.getAmount());
        fine.setReason(request.getReason() != null ? request.getReason() : "Damage / Loss fine");
        fine.setNote("Added by admin");

        if (request.getBookId() != null) {
            bookRepository.findById(request.getBookId()).ifPresent(fine::setBook);
        }
        if (request.getBorrowRecordId() != null) {
            borrowRecordRepository.findById(request.getBorrowRecordId()).ifPresent(fine::setBorrowRecord);
        }

        boolean payNow = "true".equalsIgnoreCase(request.getPayNow());
        fine.setFineStatus(payNow ? FineStatus.PAID : FineStatus.PENDING);

        Fine saved = fineRepository.save(fine);
        syncUserFineAmount(user);
        return FineResponse.fromFine(saved);
    }

    public FineResponse returnBookByIsbn(String isbn) {
        BorrowRecord record = borrowRecordRepository
                .findFirstByBookIsbnAndBorrowStatusIn(
                        isbn, Arrays.asList(BorrowStatus.BORROWED, BorrowStatus.OVERDUE))
                .orElseThrow(() -> new RuntimeException("No active borrow record found for ISBN: " + isbn));

        record.recalculateOverdue();
        record.setReturnDate(LocalDate.now());
        record.setBorrowStatus(BorrowStatus.RETURNED);
        borrowRecordRepository.save(record);

        // Check if a MANUAL fine already replaced the overdue fine for this record.
        // If so, just update its reason to reflect the book is now returned — keep the admin amount.
        Fine existing = fineRepository.findByBorrowRecordId(record.getId()).orElse(null);
        if (existing != null && existing.getFineType() == FineType.MANUAL
                && existing.getFineStatus() == FineStatus.PENDING) {
            existing.setReason("Book returned — damage/loss fine pending payment");
            Fine saved = fineRepository.save(existing);
            syncUserFineAmount(record.getUser());
            return FineResponse.fromFine(saved);
        }

        double fineAmount = record.getOverdueAmount();
        Fine fine = existing != null ? existing : new Fine();
        fine.setUser(record.getUser());
        fine.setBorrowRecord(record);
        fine.setBook(record.getBook());
        fine.setFineType(FineType.OVERDUE);
        fine.setAmount(fineAmount);
        fine.setReason("Book returned — fine pending payment");
        fine.setNote("Rs.100 per overdue day, capped at 90 days or book price. Overdue days: " + record.getOverdueDays());
        fine.setFineStatus(FineStatus.PENDING);
        Fine saved = fineRepository.save(fine);
        syncUserFineAmount(record.getUser());
        return FineResponse.fromFine(saved);
    }

    public FineResponse updateFineStatus(Long fineId, String action) {
        Fine fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new RuntimeException("Fine not found"));

        switch (action.toUpperCase()) {
            case "PAID"    -> fine.setFineStatus(FineStatus.PAID);
            case "WAIVED"  -> fine.setFineStatus(FineStatus.WAIVED);
            case "PENDING" -> fine.setFineStatus(FineStatus.PENDING);
            default -> throw new RuntimeException("Invalid action. Use PAID, WAIVED, or PENDING");
        }

        if (fine.getBook() != null) {
            fine.getBook().setStatus(BookStatus.AVAILABLE);
            bookRepository.save(fine.getBook());
        }

        Fine saved = fineRepository.save(fine);
        syncUserFineAmount(fine.getUser());
        return FineResponse.fromFine(saved);
    }
}