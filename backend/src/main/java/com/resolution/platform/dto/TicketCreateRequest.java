package com.resolution.platform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class TicketCreateRequest {

    // Optional if authenticated as Customer; required if Agent/Admin
    private Long customerId;

    @NotBlank(message = "Ticket title is required")
    private String title;

    @NotBlank(message = "Problem description is required")
    private String description;

    private String product; // Optional manual override, otherwise classifier sets it

    public TicketCreateRequest() {
    }

    public TicketCreateRequest(Long customerId, String title, String description, String product) {
        this.customerId = customerId;
        this.title = title;
        this.description = description;
        this.product = product;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getProduct() {
        return product;
    }

    public void setProduct(String product) {
        this.product = product;
    }
}
