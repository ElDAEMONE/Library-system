package com.library.usermanagement.dto;

import com.library.usermanagement.model.Fine;
import com.library.usermanagement.model.FineStatus;
import com.library.usermanagement.model.FineType;

public class FineResponse {

    private Long fineId;
    private Long userId;
    private String studentName;
    private String studentEmail;
    private Long borrowRecordId;
    private Long bookId;
    private String bookTitle;
    private String isbn;
    private String borrowDate;
    private String dueDate;
    private String returnDate;
    private long overdueDays;
    private FineType fineType;
    private Double amount;
    private String reason;
    private String note;
    private FineStatus fineStatus;
    private String createdAt;

    public FineResponse() {}

    public static FineResponse fromFine(Fine fine) {
        FineResponse r = new FineResponse();
        r.fineId = fine.getId();
        if (fine.getUser() != null) {
            r.userId = fine.getUser().getId();
            r.studentName = fine.getUser().getFirstName() + " " + fine.getUser().getLastName();
            r.studentEmail = fine.getUser().getEmail();
        }
        if (fine.getBorrowRecord() != null) {
            r.borrowRecordId = fine.getBorrowRecord().getId();
            r.borrowDate = fine.getBorrowRecord().getBorrowDate() != null
                    ? fine.getBorrowRecord().getBorrowDate().toString() : null;
            r.dueDate = fine.getBorrowRecord().getDueDate() != null
                    ? fine.getBorrowRecord().getDueDate().toString() : null;
            r.returnDate = fine.getBorrowRecord().getReturnDate() != null
                    ? fine.getBorrowRecord().getReturnDate().toString() : null;
            r.overdueDays = fine.getBorrowRecord().getOverdueDays();
        }
        if (fine.getBook() != null) {
            r.bookId = fine.getBook().getId();
            r.bookTitle = fine.getBook().getTitle();
            r.isbn = fine.getBook().getIsbn();
        }
        r.fineType = fine.getFineType();
        r.amount = fine.getAmount();
        r.reason = fine.getReason();
        r.note = fine.getNote();
        r.fineStatus = fine.getFineStatus();
        r.createdAt = fine.getCreatedAt() != null ? fine.getCreatedAt().toString() : null;
        return r;
    }

    public Long getFineId() { return fineId; }
    public Long getUserId() { return userId; }
    public String getStudentName() { return studentName; }
    public String getStudentEmail() { return studentEmail; }
    public Long getBorrowRecordId() { return borrowRecordId; }
    public Long getBookId() { return bookId; }
    public String getBookTitle() { return bookTitle; }
    public String getIsbn() { return isbn; }
    public String getBorrowDate() { return borrowDate; }
    public String getDueDate() { return dueDate; }
    public String getReturnDate() { return returnDate; }
    public long getOverdueDays() { return overdueDays; }
    public FineType getFineType() { return fineType; }
    public Double getAmount() { return amount; }
    public String getReason() { return reason; }
    public String getNote() { return note; }
    public FineStatus getFineStatus() { return fineStatus; }
    public String getCreatedAt() { return createdAt; }

    public void setFineId(Long fineId) { this.fineId = fineId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public void setStudentEmail(String studentEmail) { this.studentEmail = studentEmail; }
    public void setBorrowRecordId(Long borrowRecordId) { this.borrowRecordId = borrowRecordId; }
    public void setBookId(Long bookId) { this.bookId = bookId; }
    public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }
    public void setIsbn(String isbn) { this.isbn = isbn; }
    public void setBorrowDate(String borrowDate) { this.borrowDate = borrowDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }
    public void setReturnDate(String returnDate) { this.returnDate = returnDate; }
    public void setOverdueDays(long overdueDays) { this.overdueDays = overdueDays; }
    public void setFineType(FineType fineType) { this.fineType = fineType; }
    public void setAmount(Double amount) { this.amount = amount; }
    public void setReason(String reason) { this.reason = reason; }
    public void setNote(String note) { this.note = note; }
    public void setFineStatus(FineStatus fineStatus) { this.fineStatus = fineStatus; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}