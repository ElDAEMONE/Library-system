package com.library.usermanagement.dto;

public class ManualFineRequest {

    private Long userId;
    private Long bookId;
    private Double amount;
    private String reason;
    private String note;

    public ManualFineRequest() {}

    public Long getUserId() { return userId; }
    public Long getBookId() { return bookId; }
    public Double getAmount() { return amount; }
    public String getReason() { return reason; }
    public String getNote() { return note; }

    public void setUserId(Long userId) { this.userId = userId; }
    public void setBookId(Long bookId) { this.bookId = bookId; }
    public void setAmount(Double amount) { this.amount = amount; }
    public void setReason(String reason) { this.reason = reason; }
    public void setNote(String note) { this.note = note; }
}