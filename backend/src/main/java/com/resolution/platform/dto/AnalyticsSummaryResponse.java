package com.resolution.platform.dto;

import java.util.List;
import java.util.Map;

public class AnalyticsSummaryResponse {

    private long totalTickets;
    private long openTickets;
    private long inProgressTickets;
    private long resolvedTickets;
    private String mostCommonIssue;
    private String mostUsedArticle;
    private String mostRecommendedArticle;
    private double averageRating;
    private double articleEffectivenessPercentage;
    private double averageResolutionTimeMinutes;
    private Map<String, Long> categoryDistribution;
    private List<Map<String, Object>> frequentlyUsedArticles;
    private List<Map<String, Object>> frequentlyRecommendedArticles;

    public AnalyticsSummaryResponse() {
    }

    public AnalyticsSummaryResponse(long totalTickets, long openTickets, long inProgressTickets, long resolvedTickets,
                                    String mostCommonIssue, String mostUsedArticle, String mostRecommendedArticle,
                                    double averageRating, double articleEffectivenessPercentage,
                                    double averageResolutionTimeMinutes, Map<String, Long> categoryDistribution,
                                    List<Map<String, Object>> frequentlyUsedArticles,
                                    List<Map<String, Object>> frequentlyRecommendedArticles) {
        this.totalTickets = totalTickets;
        this.openTickets = openTickets;
        this.inProgressTickets = inProgressTickets;
        this.resolvedTickets = resolvedTickets;
        this.mostCommonIssue = mostCommonIssue;
        this.mostUsedArticle = mostUsedArticle;
        this.mostRecommendedArticle = mostRecommendedArticle;
        this.averageRating = averageRating;
        this.articleEffectivenessPercentage = articleEffectivenessPercentage;
        this.averageResolutionTimeMinutes = averageResolutionTimeMinutes;
        this.categoryDistribution = categoryDistribution;
        this.frequentlyUsedArticles = frequentlyUsedArticles;
        this.frequentlyRecommendedArticles = frequentlyRecommendedArticles;
    }

    public long getTotalTickets() { return totalTickets; }
    public void setTotalTickets(long totalTickets) { this.totalTickets = totalTickets; }

    public long getOpenTickets() { return openTickets; }
    public void setOpenTickets(long openTickets) { this.openTickets = openTickets; }

    public long getInProgressTickets() { return inProgressTickets; }
    public void setInProgressTickets(long inProgressTickets) { this.inProgressTickets = inProgressTickets; }

    public long getResolvedTickets() { return resolvedTickets; }
    public void setResolvedTickets(long resolvedTickets) { this.resolvedTickets = resolvedTickets; }

    public String getMostCommonIssue() { return mostCommonIssue; }
    public void setMostCommonIssue(String mostCommonIssue) { this.mostCommonIssue = mostCommonIssue; }

    public String getMostUsedArticle() { return mostUsedArticle; }
    public void setMostUsedArticle(String mostUsedArticle) { this.mostUsedArticle = mostUsedArticle; }

    public String getMostRecommendedArticle() { return mostRecommendedArticle; }
    public void setMostRecommendedArticle(String mostRecommendedArticle) { this.mostRecommendedArticle = mostRecommendedArticle; }

    public double getAverageRating() { return averageRating; }
    public void setAverageRating(double averageRating) { this.averageRating = averageRating; }

    public double getArticleEffectivenessPercentage() { return articleEffectivenessPercentage; }
    public void setArticleEffectivenessPercentage(double articleEffectivenessPercentage) { this.articleEffectivenessPercentage = articleEffectivenessPercentage; }

    public double getAverageResolutionTimeMinutes() { return averageResolutionTimeMinutes; }
    public void setAverageResolutionTimeMinutes(double averageResolutionTimeMinutes) { this.averageResolutionTimeMinutes = averageResolutionTimeMinutes; }

    public Map<String, Long> getCategoryDistribution() { return categoryDistribution; }
    public void setCategoryDistribution(Map<String, Long> categoryDistribution) { this.categoryDistribution = categoryDistribution; }

    public List<Map<String, Object>> getFrequentlyUsedArticles() { return frequentlyUsedArticles; }
    public void setFrequentlyUsedArticles(List<Map<String, Object>> frequentlyUsedArticles) { this.frequentlyUsedArticles = frequentlyUsedArticles; }

    public List<Map<String, Object>> getFrequentlyRecommendedArticles() { return frequentlyRecommendedArticles; }
    public void setFrequentlyRecommendedArticles(List<Map<String, Object>> frequentlyRecommendedArticles) { this.frequentlyRecommendedArticles = frequentlyRecommendedArticles; }
}
