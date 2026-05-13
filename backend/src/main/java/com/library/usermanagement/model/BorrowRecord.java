package com.library.usermanagement.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "borrow_records")
public class BorrowRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(name = "borrow_date", nullable = false)
    private LocalDate borrowDate;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "return_date")
    private LocalDate returnDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "borrow_status", nullable = false)
    private BorrowStatus borrowStatus = BorrowStatus.BORROWED;

    // Computed daily by scheduler — 0 until past due date
    @Column(name = "overdue_days", nullable = false)
    private long overdueDays = 0;

    // overdue_days * 100, capped at book price
    @Column(name = "overdue_amount", nullable = false)
    private double overdueAmount = 0.0;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    /** Recalculates overdueDays and overdueAmount based on today. */
    public void recalculateOverdue() {
        if (borrowStatus == BorrowStatus.RETURNED) return;
        long days = ChronoUnit.DAYS.between(dueDate, LocalDate.now());
        overdueDays = Math.max(0, Math.min(days, 90));
        overdueAmount = Math.min(overdueDays * 100.0,
                book != null && book.getPrice() != null ? book.getPrice() : overdueDays * 100.0);
        if (overdueDays > 0) borrowStatus = BorrowStatus.OVERDUE;
    }

    public BorrowRecord() {}

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Book getBook() { return book; }
    public LocalDate getBorrowDate() { return borrowDate; }
    public LocalDate getDueDate() { return dueDate; }
    public LocalDate getReturnDate() { return returnDate; }
    public BorrowStatus getBorrowStatus() { return borrowStatus; }
    public long getOverdueDays() { return overdueDays; }
    public double getOverdueAmount() { return overdueAmount; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setUser(User user) { this.user = user; }
    public void setBook(Book book) { this.book = book; }
    public void setBorrowDate(LocalDate borrowDate) { this.borrowDate = borrowDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public void setReturnDate(LocalDate returnDate) { this.returnDate = returnDate; }
    public void setBorrowStatus(BorrowStatus borrowStatus) { this.borrowStatus = borrowStatus; }
    public void setOverdueDays(long overdueDays) { this.overdueDays = overdueDays; }
    public void setOverdueAmount(double overdueAmount) { this.overdueAmount = overdueAmount; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}