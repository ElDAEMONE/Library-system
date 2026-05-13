package com.library.usermanagement.dto;

import java.time.LocalDate;

public class BorrowRequest {

    private Long userId;
    private Long bookId;
    private LocalDate borrowDate;  // optional, defaults to today
    private LocalDate dueDate;     // required

    public BorrowRequest() {}

    public Long getUserId() { return userId; }
    public Long getBookId() { return bookId; }
    public LocalDate getBorrowDate() { return borrowDate; }
    public LocalDate getDueDate() { return dueDate; }

    public void setUserId(Long userId) { this.userId = userId; }
    public void setBookId(Long bookId) { this.bookId = bookId; }
    public void setBorrowDate(LocalDate borrowDate) { this.borrowDate = borrowDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
}
