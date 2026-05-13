package com.library.usermanagement.dto;

public class FineDecisionRequest {

    private String action; // PAID, PENDING, WAIVED

    public FineDecisionRequest() {}

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
}