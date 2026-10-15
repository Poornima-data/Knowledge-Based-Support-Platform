package com.resolution.platform.service;

import com.resolution.platform.dto.AnalyticsSummaryResponse;
import com.resolution.platform.entity.Resolution;
import com.resolution.platform.repository.FeedbackRepository;
import com.resolution.platform.repository.RecommendationRepository;
import com.resolution.platform.repository.ResolutionRepository;
import com.resolution.platform.repository.SupportRequestRepository;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.*;

@Service
public class AnalyticsService {

    private final SupportRequestRepository supportRequestRepository;
    private final ResolutionRepository resolutionRepository;
    private final FeedbackRepository feedbackRepository;
    private final RecommendationRepository recommendationRepository;

    public AnalyticsService(SupportRequestRepository supportRequestRepository,
                            ResolutionRepository resolutionRepository,
                            FeedbackRepository feedbackRepository,
                            RecommendationRepository recommendationRepository) {
        this.supportRequestRepository = supportRequestRepository;
        this.resolutionRepository = resolutionRepository;
        this.feedbackRepository = feedbackRepository;
        this.recommendationRepository = recommendationRepository;
    }

    public AnalyticsSummaryResponse getSummary() {
        long totalTickets = supportRequestRepository.count();
        long openTickets = supportRequestRepository.countByStatus("OPEN");
        long inProgressTickets = supportRequestRepository.countByStatus("IN_PROGRESS");
        long resolvedTickets = supportRequestRepository.countByStatus("RESOLVED");

        // Most common issue
        String mostCommonIssue = "N/A";
        List<Object[]> commonIssues = supportRequestRepository.findMostCommonIssueTypes();
        if (!commonIssues.isEmpty()) {
            mostCommonIssue = String.valueOf(commonIssues.get(0)[0]);
        }

        // Most used articles
        String mostUsedArticle = "N/A";
        List<Map<String, Object>> frequentlyUsedArticles = new ArrayList<>();
        List<Object[]> usedArticles = resolutionRepository.findMostUsedArticles();
        for (Object[] row : usedArticles) {
            String title = String.valueOf(row[0]);
            Long count = ((Number) row[1]).longValue();
            Map<String, Object> map = new HashMap<>();
            map.put("title", title);
            map.put("usageCount", count);
            frequentlyUsedArticles.add(map);
        }
        if (!frequentlyUsedArticles.isEmpty()) {
            mostUsedArticle = String.valueOf(frequentlyUsedArticles.get(0).get("title"));
        }

        // Most recommended articles
        String mostRecommendedArticle = "N/A";
        List<Map<String, Object>> frequentlyRecommendedArticles = new ArrayList<>();
        List<Object[]> recArticles = recommendationRepository.findMostRecommendedArticles();
        for (Object[] row : recArticles) {
            String title = String.valueOf(row[0]);
            Long count = ((Number) row[1]).longValue();
            Map<String, Object> map = new HashMap<>();
            map.put("title", title);
            map.put("recommendCount", count);
            frequentlyRecommendedArticles.add(map);
        }
        if (!frequentlyRecommendedArticles.isEmpty()) {
            mostRecommendedArticle = String.valueOf(frequentlyRecommendedArticles.get(0).get("title"));
        }

        // Average feedback rating
        Double avgRating = feedbackRepository.getAverageFeedbackRating();
        double averageRating = (avgRating != null) ? Math.round(avgRating * 10.0) / 10.0 : 0.0;

        // Article effectiveness percentage (useful / total feedback)
        long totalFeedback = feedbackRepository.count();
        long usefulCount = feedbackRepository.countUsefulFeedback();
        double effectiveness = (totalFeedback > 0)
                ? Math.round(((double) usefulCount / totalFeedback) * 1000.0) / 10.0
                : 100.0;

        // Category distribution
        Map<String, Long> categoryDistribution = new LinkedHashMap<>();
        List<Object[]> catRows = supportRequestRepository.findCategoryDistribution();
        for (Object[] row : catRows) {
            String category = String.valueOf(row[0]);
            Long count = ((Number) row[1]).longValue();
            categoryDistribution.put(category, count);
        }

        // Average resolution time (minutes)
        double averageResolutionTimeMinutes = 0.0;
        List<Resolution> resolutions = resolutionRepository.findAll();
        if (!resolutions.isEmpty()) {
            long totalMinutes = 0;
            int count = 0;
            for (Resolution res : resolutions) {
                if (res.getSupportRequest() != null && res.getSupportRequest().getCreatedAt() != null && res.getResolvedAt() != null) {
                    long minutes = Math.max(1, Duration.between(res.getSupportRequest().getCreatedAt(), res.getResolvedAt()).toMinutes());
                    totalMinutes += minutes;
                    count++;
                }
            }
            if (count > 0) {
                averageResolutionTimeMinutes = Math.round(((double) totalMinutes / count) * 10.0) / 10.0;
            }
        }

        return new AnalyticsSummaryResponse(
                totalTickets,
                openTickets,
                inProgressTickets,
                resolvedTickets,
                mostCommonIssue,
                mostUsedArticle,
                mostRecommendedArticle,
                averageRating,
                effectiveness,
                averageResolutionTimeMinutes,
                categoryDistribution,
                frequentlyUsedArticles,
                frequentlyRecommendedArticles
        );
    }
}
