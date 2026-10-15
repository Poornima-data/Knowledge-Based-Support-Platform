package com.resolution.platform.recommendation;

import com.resolution.platform.dto.RecommendationResponse;
import com.resolution.platform.entity.KnowledgeArticle;
import com.resolution.platform.entity.KnowledgeCategory;
import com.resolution.platform.entity.SupportRequest;
import com.resolution.platform.repository.KnowledgeArticleRepository;
import com.resolution.platform.repository.RecommendationRepository;
import com.resolution.platform.repository.SupportRequestRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class RecommendationServiceTest {

    @Mock
    private KnowledgeArticleRepository articleRepository;

    @Mock
    private SupportRequestRepository supportRequestRepository;

    @Mock
    private RecommendationRepository recommendationRepository;

    @Mock
    private ArticleScorer articleScorer;

    @InjectMocks
    private RecommendationService recommendationService;

    private SupportRequest ticket;
    private KnowledgeArticle article1;
    private KnowledgeArticle article2;
    private KnowledgeArticle article3;

    @BeforeEach
    void setUp() {
        ticket = new SupportRequest();
        ticket.setId(101L);
        ticket.setTitle("Refund delayed");
        ticket.setCategory("PAYMENT");
        ticket.setIssueType("PAYMENT_FAILURE");
        ticket.setProduct("Checkout");

        KnowledgeCategory category = new KnowledgeCategory();
        category.setName("PAYMENT");

        article1 = new KnowledgeArticle();
        article1.setId(1L);
        article1.setTitle("Payment troubleshooting");
        article1.setCategory(category);
        article1.setIssueType("PAYMENT_FAILURE");
        article1.setProduct("Checkout");

        article2 = new KnowledgeArticle();
        article2.setId(2L);
        article2.setTitle("General Checkout help");
        article2.setCategory(category);
        article2.setIssueType("GENERAL");
        article2.setProduct("Checkout");

        article3 = new KnowledgeArticle();
        article3.setId(3L);
        article3.setTitle("Irrelevant Article");
        article3.setCategory(category);
        article3.setIssueType("OTHER");
        article3.setProduct("Unrelated");
    }

    @Test
    void testGetRecommendationsSortedAndFiltered() {
        when(supportRequestRepository.findById(101L)).thenReturn(Optional.of(ticket));
        when(articleRepository.findByPublishedTrue()).thenReturn(Arrays.asList(article1, article2, article3));

        when(articleScorer.calculateScore(ticket, article1))
                .thenReturn(new ArticleScorer.ScoreDetail(90, "Score: 90"));
        when(articleScorer.calculateScore(ticket, article2))
                .thenReturn(new ArticleScorer.ScoreDetail(40, "Score: 40"));
        when(articleScorer.calculateScore(ticket, article3))
                .thenReturn(new ArticleScorer.ScoreDetail(5, "Score: 5")); // Should be filtered out (< 10)

        List<RecommendationResponse> results = recommendationService.getRecommendationsForTicket(101L);

        assertEquals(2, results.size(), "Only articles with score >= 10 should be returned");
        assertEquals(1L, results.get(0).getArticleId(), "Highest score (90) should be first");
        assertEquals(90, results.get(0).getScore());
        assertEquals(2L, results.get(1).getArticleId(), "Second highest score (40) should be second");
        assertEquals(40, results.get(1).getScore());

        verify(recommendationRepository).deleteBySupportRequestId(101L);
        verify(recommendationRepository, times(2)).save(any());
    }
}
