package com.resolution.platform.recommendation;

import com.resolution.platform.dto.RecommendationResponse;
import com.resolution.platform.entity.KnowledgeArticle;
import com.resolution.platform.entity.Recommendation;
import com.resolution.platform.entity.SupportRequest;
import com.resolution.platform.exception.ResourceNotFoundException;
import com.resolution.platform.repository.KnowledgeArticleRepository;
import com.resolution.platform.repository.RecommendationRepository;
import com.resolution.platform.repository.SupportRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class RecommendationService {

    private final KnowledgeArticleRepository articleRepository;
    private final SupportRequestRepository supportRequestRepository;
    private final RecommendationRepository recommendationRepository;
    private final ArticleScorer articleScorer;

    public RecommendationService(KnowledgeArticleRepository articleRepository,
                                 SupportRequestRepository supportRequestRepository,
                                 RecommendationRepository recommendationRepository,
                                 ArticleScorer articleScorer) {
        this.articleRepository = articleRepository;
        this.supportRequestRepository = supportRequestRepository;
        this.recommendationRepository = recommendationRepository;
        this.articleScorer = articleScorer;
    }

    /**
     * Recommends articles for a given Support Request ticket and saves recommendations.
     */
    @Transactional
    public List<RecommendationResponse> getRecommendationsForTicket(Long ticketId) {
        SupportRequest ticket = supportRequestRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Support request ticket not found with id: " + ticketId));

        List<KnowledgeArticle> articles = articleRepository.findByPublishedTrue();
        List<RecommendationResponse> responseList = new ArrayList<>();

        // Clear any old recommendations for this ticket
        recommendationRepository.deleteBySupportRequestId(ticket.getId());

        for (KnowledgeArticle article : articles) {
            ArticleScorer.ScoreDetail scoreDetail = articleScorer.calculateScore(ticket, article);
            
            // Only keep articles that have at least some relevance (score >= 10)
            if (scoreDetail.getTotalScore() >= 10) {
                // Save to recommendations table
                Recommendation rec = new Recommendation(ticket, article, scoreDetail.getTotalScore());
                recommendationRepository.save(rec);

                responseList.add(new RecommendationResponse(
                        article.getId(),
                        article.getTitle(),
                        article.getCategory().getName(),
                        article.getIssueType(),
                        article.getProduct(),
                        article.getContent(),
                        scoreDetail.getTotalScore(),
                        scoreDetail.getBreakdown()
                ));
            }
        }

        // Sort descending by highest score
        responseList.sort(Comparator.comparingInt(RecommendationResponse::getScore).reversed());

        return responseList;
    }
}
