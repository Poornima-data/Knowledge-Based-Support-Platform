package com.resolution.platform.dto;

public class RecommendationResponse {

    private Long articleId;
    private String title;
    private String category;
    private String issueType;
    private String product;
    private String content;
    private int score; // Total score out of 100
    private String scoreBreakdown; // e.g., "Category: 40/40, IssueType: 30/30, Product: 20/20, Keywords: 10/10"

    public RecommendationResponse() {
    }

    public RecommendationResponse(Long articleId, String title, String category, String issueType, String product, String content, int score, String scoreBreakdown) {
        this.articleId = articleId;
        this.title = title;
        this.category = category;
        this.issueType = issueType;
        this.product = product;
        this.content = content;
        this.score = score;
        this.scoreBreakdown = scoreBreakdown;
    }

    public Long getArticleId() {
        return articleId;
    }

    public void setArticleId(Long articleId) {
        this.articleId = articleId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getIssueType() {
        return issueType;
    }

    public void setIssueType(String issueType) {
        this.issueType = issueType;
    }

    public String getProduct() {
        return product;
    }

    public void setProduct(String product) {
        this.product = product;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public int getScore() {
        return score;
    }

    public void setScore(int score) {
        this.score = score;
    }

    public String getScoreBreakdown() {
        return scoreBreakdown;
    }

    public void setScoreBreakdown(String scoreBreakdown) {
        this.scoreBreakdown = scoreBreakdown;
    }
}
