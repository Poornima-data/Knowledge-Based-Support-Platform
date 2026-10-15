package com.resolution.platform.recommendation;

import com.resolution.platform.entity.KnowledgeArticle;
import com.resolution.platform.entity.KnowledgeCategory;
import com.resolution.platform.entity.SupportRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class ArticleScorerTest {

    private ArticleScorer scorer;

    @BeforeEach
    void setUp() {
        scorer = new ArticleScorer();
    }

    @Test
    void testFullScoreMatch() {
        KnowledgeCategory category = new KnowledgeCategory();
        category.setName("PAYMENT");

        KnowledgeArticle article = new KnowledgeArticle();
        article.setCategory(category);
        article.setIssueType("PAYMENT_FAILURE");
        article.setProduct("Checkout Portal");
        article.setKeywords("payment, refund, transaction, checkout");

        SupportRequest ticket = new SupportRequest();
        ticket.setCategory("PAYMENT");
        ticket.setIssueType("PAYMENT_FAILURE");
        ticket.setProduct("Checkout Portal");
        ticket.setTitle("Payment deducted but order failed");
        ticket.setDescription("My payment was debited during checkout and I need a refund.");

        ArticleScorer.ScoreDetail detail = scorer.calculateScore(ticket, article);

        assertEquals(100, detail.getTotalScore());
        assertTrue(detail.getBreakdown().contains("Category: 40/40"));
        assertTrue(detail.getBreakdown().contains("IssueType: 30/30"));
        assertTrue(detail.getBreakdown().contains("Product: 20/20"));
        assertTrue(detail.getBreakdown().contains("Keywords: 10/10"));
    }

    @Test
    void testPartialScoreMatch() {
        KnowledgeCategory category = new KnowledgeCategory();
        category.setName("PAYMENT");

        KnowledgeArticle article = new KnowledgeArticle();
        article.setCategory(category);
        article.setIssueType("PAYMENT_FAILURE");
        article.setProduct("Checkout Portal");
        article.setKeywords("stripe, gateway");

        SupportRequest ticket = new SupportRequest();
        ticket.setCategory("PAYMENT");
        ticket.setIssueType("PAYMENT_PENDING"); // No issue type match (0/30)
        ticket.setProduct("Checkout Portal");    // Product match (20/20)
        ticket.setTitle("Pending transaction");
        ticket.setDescription("Ticket about pending state waiting for bank confirmation");

        ArticleScorer.ScoreDetail detail = scorer.calculateScore(ticket, article);

        // Category: 40, IssueType: 0, Product: 20, Keywords: 0 = 60
        assertEquals(60, detail.getTotalScore());
    }

    @Test
    void testZeroScoreMatch() {
        KnowledgeCategory category = new KnowledgeCategory();
        category.setName("SOFTWARE");

        KnowledgeArticle article = new KnowledgeArticle();
        article.setCategory(category);
        article.setIssueType("APP_CRASH");
        article.setProduct("Mobile App");
        article.setKeywords("android, ios, freeze");

        SupportRequest ticket = new SupportRequest();
        ticket.setCategory("ORDER");
        ticket.setIssueType("SHIPPING_DELAY");
        ticket.setProduct("Logistics Platform");
        ticket.setTitle("Delivery delayed");
        ticket.setDescription("Where is my package tracking?");

        ArticleScorer.ScoreDetail detail = scorer.calculateScore(ticket, article);

        assertEquals(0, detail.getTotalScore());
    }

    @Test
    void testSingleKeywordMatch() {
        KnowledgeCategory category = new KnowledgeCategory();
        category.setName("AUTHENTICATION");

        KnowledgeArticle article = new KnowledgeArticle();
        article.setCategory(category);
        article.setIssueType("LOGIN_2FA_ISSUE");
        article.setProduct("User Account");
        article.setKeywords("authenticator, verification");

        SupportRequest ticket = new SupportRequest();
        ticket.setCategory("ORDER"); // mismatch
        ticket.setIssueType("ORDER_CANCEL"); // mismatch
        ticket.setProduct("Checkout"); // mismatch
        ticket.setTitle("Order cancellation");
        ticket.setDescription("Please send verification to my email"); // 1 keyword: 'verification'

        ArticleScorer.ScoreDetail detail = scorer.calculateScore(ticket, article);

        assertEquals(5, detail.getTotalScore());
        assertTrue(detail.getBreakdown().contains("Keywords: 5/10"));
    }
}
