package com.resolution.platform.recommendation;

import com.resolution.platform.entity.KnowledgeArticle;
import com.resolution.platform.entity.SupportRequest;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Locale;

/**
 * ArticleScorer calculates a relevance score (0 - 100) between a Support Request
 * and a Knowledge Base Article.
 *
 * Viva Algorithm Formulation:
 * ----------------------------
 * 1. Category Match:   40 points
 * 2. Issue Type Match: 30 points
 * 3. Product Match:    20 points
 * 4. Keyword Match:    10 points
 * ----------------------------
 * Total Maximum Score = 100 points
 */
@Component
public class ArticleScorer {

    public static class ScoreDetail {
        private final int totalScore;
        private final String breakdown;

        public ScoreDetail(int totalScore, String breakdown) {
            this.totalScore = totalScore;
            this.breakdown = breakdown;
        }

        public int getTotalScore() {
            return totalScore;
        }

        public String getBreakdown() {
            return breakdown;
        }
    }

    public ScoreDetail calculateScore(SupportRequest ticket, KnowledgeArticle article) {
        int categoryScore = 0;
        int issueTypeScore = 0;
        int productScore = 0;
        int keywordScore = 0;

        // 1. Category Match (40 pts)
        if (article.getCategory() != null && 
            article.getCategory().getName().equalsIgnoreCase(ticket.getCategory())) {
            categoryScore = 40;
        }

        // 2. Issue Type Match (30 pts)
        if (article.getIssueType() != null && 
            article.getIssueType().equalsIgnoreCase(ticket.getIssueType())) {
            issueTypeScore = 30;
        }

        // 3. Product Match (20 pts)
        if (article.getProduct() != null && 
            article.getProduct().equalsIgnoreCase(ticket.getProduct())) {
            productScore = 20;
        }

        // 4. Keyword & Content Match (10 pts)
        String combinedTicketText = ((ticket.getTitle() != null ? ticket.getTitle() : "") + " " + 
                                     (ticket.getDescription() != null ? ticket.getDescription() : "")).toLowerCase(Locale.ROOT);
        String articleKeywords = (article.getKeywords() != null ? article.getKeywords() : "").toLowerCase(Locale.ROOT);
        
        long matchedKeywordsCount = Arrays.stream(articleKeywords.split("[,\\s]+"))
                .map(String::trim)
                .filter(k -> k.length() >= 3)
                .distinct()
                .filter(combinedTicketText::contains)
                .count();

        if (matchedKeywordsCount >= 2) {
            keywordScore = 10;
        } else if (matchedKeywordsCount == 1) {
            keywordScore = 5;
        }

        int total = categoryScore + issueTypeScore + productScore + keywordScore;
        String breakdown = String.format("Category: %d/40, IssueType: %d/30, Product: %d/20, Keywords: %d/10",
                categoryScore, issueTypeScore, productScore, keywordScore);

        return new ScoreDetail(total, breakdown);
    }
}
