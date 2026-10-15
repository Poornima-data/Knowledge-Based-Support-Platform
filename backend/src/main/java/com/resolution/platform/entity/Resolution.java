package com.resolution.platform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resolutions")
public class Resolution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "support_request_id", nullable = false, unique = true)
    private SupportRequest supportRequest;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "agent_id", nullable = false)
    private User agent;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "article_id", nullable = false)
    private KnowledgeArticle article;

    @Column(name = "solution_applied", nullable = false, columnDefinition = "TEXT")
    private String solutionApplied;

    @Column(name = "resolution_outcome", nullable = false, length = 50)
    private String resolutionOutcome = "SUCCESS";

    @Column(name = "resolved_at", updatable = false)
    private LocalDateTime resolvedAt = LocalDateTime.now();

    public Resolution() {
    }

    public Resolution(SupportRequest supportRequest, User agent, KnowledgeArticle article, String solutionApplied, String resolutionOutcome) {
        this.supportRequest = supportRequest;
        this.agent = agent;
        this.article = article;
        this.solutionApplied = solutionApplied;
        this.resolutionOutcome = resolutionOutcome;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public SupportRequest getSupportRequest() {
        return supportRequest;
    }

    public void setSupportRequest(SupportRequest supportRequest) {
        this.supportRequest = supportRequest;
    }

    public User getAgent() {
        return agent;
    }

    public void setAgent(User agent) {
        this.agent = agent;
    }

    public KnowledgeArticle getArticle() {
        return article;
    }

    public void setArticle(KnowledgeArticle article) {
        this.article = article;
    }

    public String getSolutionApplied() {
        return solutionApplied;
    }

    public void setSolutionApplied(String solutionApplied) {
        this.solutionApplied = solutionApplied;
    }

    public String getResolutionOutcome() {
        return resolutionOutcome;
    }

    public void setResolutionOutcome(String resolutionOutcome) {
        this.resolutionOutcome = resolutionOutcome;
    }

    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(LocalDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }
}
