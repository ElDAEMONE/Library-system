package com.library.usermanagement.dto;

public class DamageFineRequest {

    private Long userId;
    private Long bookId;
    private Long borrowRecordId;   // used to cancel the original overdue fine
    private Double amount;
    private String reason;
    private String payNow;

    public DamageFineRequest() {}

    public Long getUserId() { return userId; }
    public Long getBookId() { return bookId; }
    public Long getBorrowRecordId() { return borrowRecordId; }
    public Double getAmount() { return amount; }
    public String getReason() { return reason; }
    public String getPayNow() { return payNow; }

    public void setUserId(Long userId) { this.userId = userId; }
    public void setBookId(Long bookId) { this.bookId = bookId; }
    public void setBorrowRecordId(Long borrowRecordId) { this.borrowRecordId = borrowRecordId; }
    public void setAmount(Double amount) { this.amount = amount; }
    public void setReason(String reason) { this.reason = reason; }
    public void setPayNow(String payNow) { this.payNow = payNow; }
}
