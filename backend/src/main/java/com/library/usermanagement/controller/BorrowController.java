package com.library.usermanagement.controller;

import com.library.usermanagement.dto.ApiResponse;
import com.library.usermanagement.dto.BorrowRequest;
import com.library.usermanagement.model.*;
import com.library.usermanagement.repository.BookRepository;
import com.library.usermanagement.repository.BorrowRecordRepository;
import com.library.usermanagement.repository.FineRepository;
import com.library.usermanagement.repository.UserRepository;
import com.library.usermanagement.model.FineType;
import com.library.usermanagement.model.FineStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/borrow")
@CrossOrigin(origins = "*")
public class BorrowController {

    @Autowired private BorrowRecordRepository borrowRecordRepository;
    @Autowired private BookRepository bookRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private FineRepository fineRepository;

    /**
     * POST /api/borrow/add-book
     * Add a new book to the library (use via Postman).
     * Body: { "isbn": "978-x", "title": "...", "author": "...", "price": 1500.0, "copyNo": "C001" }
     */
    @PostMapping("/add-book")
    public ResponseEntity<ApiResponse<Book>> addBook(@RequestBody Book book) {
        try {
            if (book.getStatus() == null) book.setStatus(BookStatus.AVAILABLE);
            Book saved = bookRepository.save(book);
            return ResponseEntity.ok(ApiResponse.ok("Book added", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/borrow/assign
     * Assign a book to a user (borrow record). Use via Postman.
     * Body: { "userId": 1, "bookId": 2, "borrowDate": "2025-01-01", "dueDate": "2025-01-15" }
     * borrowDate is optional — defaults to today.
     */
    @PostMapping("/assign")
    public ResponseEntity<ApiResponse<BorrowRecord>> assignBook(@RequestBody BorrowRequest request) {
        try {
            User user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found: " + request.getUserId()));

            Book book = bookRepository.findById(request.getBookId())
                    .orElseThrow(() -> new RuntimeException("Book not found: " + request.getBookId()));

            if (book.getStatus() == BookStatus.BORROWED) {
                throw new RuntimeException("Book is already borrowed: " + book.getTitle());
            }
            if (request.getDueDate() == null) {
                throw new RuntimeException("dueDate is required");
            }

            BorrowRecord record = new BorrowRecord();
            record.setUser(user);
            record.setBook(book);
            record.setBorrowDate(request.getBorrowDate() != null ? request.getBorrowDate() : LocalDate.now());
            record.setDueDate(request.getDueDate());
            record.setBorrowStatus(BorrowStatus.BORROWED);

            // Calculate overdue immediately in case dueDate is already in the past
            record.recalculateOverdue();

            book.setStatus(BookStatus.BORROWED);
            bookRepository.save(book);

            BorrowRecord saved = borrowRecordRepository.save(record);

            // If already overdue at assign time, create the fine immediately
            if (saved.getOverdueDays() > 0) {
                Fine fine = fineRepository.findByBorrowRecordId(saved.getId()).orElseGet(Fine::new);
                fine.setUser(user);
                fine.setBorrowRecord(saved);
                fine.setBook(book);
                fine.setFineType(FineType.OVERDUE);
                fine.setAmount(saved.getOverdueAmount());
                fine.setReason("Overdue \u2014 book not yet returned");
                fine.setNote("Rs.100 per overdue day, capped at 90 days or book price. Overdue days: " + saved.getOverdueDays());
                fine.setFineStatus(FineStatus.PENDING);
                fineRepository.save(fine);
                user.setFineAmount((user.getFineAmount() == null ? 0.0 : user.getFineAmount()) + saved.getOverdueAmount());
                userRepository.save(user);
            }

            return ResponseEntity.ok(ApiResponse.ok("Book assigned to user", saved));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/borrow/user/{userId}
     * List all borrow records for a user.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<BorrowRecord>>> getBorrowsByUser(@PathVariable Long userId) {
        List<BorrowRecord> records = borrowRecordRepository.findByUserId(userId);
        return ResponseEntity.ok(ApiResponse.ok("Borrow records retrieved", records));
    }

    /**
     * GET /api/borrow/all
     * List all borrow records (admin use).
     */
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<BorrowRecord>>> getAllBorrows() {
        List<BorrowRecord> records = borrowRecordRepository.findAll();
        return ResponseEntity.ok(ApiResponse.ok("All borrow records retrieved", records));
    }
}
