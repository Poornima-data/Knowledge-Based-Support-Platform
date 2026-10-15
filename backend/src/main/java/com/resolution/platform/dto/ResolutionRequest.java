package com.resolution.platform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ResolutionRequest {

    private Long ticketId;

    // Optional, defaulted from authenticated agent if omitted
    private Long agentId;

    @NotNull(message = "Knowledge Article ID is required")
    private Long articleId;

    @NotBlank(message = "Applied solution description is required")
    private String solutionApplied;

    private String outcome = "SUCCESS";

    public ResolutionRequest() {
    }

    public ResolutionRequest(Long ticketId, Long agentId, Long articleId, String solutionApplied, String outcome) {
        this.ticketId = ticketId;
        this.agentId = agentId;
        this.articleId = articleId;
        this.solutionApplied = solutionApplied;
        this.outcome = outcome;
    }

    public Long getTicketId() {
        return ticketId;
    }

    public void setTicketId(Long ticketId) {
        this.ticketId = ticketId;
    }

    public void setSupportRequestId(Long supportRequestId) {
        if (this.ticketId == null) {
            this.ticketId = supportRequestId;
        }
    }

    public Long getAgentId() {
        return agentId;
    }

    public void setAgentId(Long agentId) {
        this.agentId = agentId;
    }

    public Long getArticleId() {
        return articleId;
    }

    public void setArticleId(Long articleId) {
        this.articleId = articleId;
    }

    public String getSolutionApplied() {
        return solutionApplied;
    }

    public void setSolutionApplied(String solutionApplied) {
        this.solutionApplied = solutionApplied;
    }

    public String getOutcome() {
        return outcome;
    }

    public void setOutcome(String outcome) {
        this.outcome = outcome;
    }
}
