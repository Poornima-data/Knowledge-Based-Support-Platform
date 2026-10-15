package com.resolution.platform.repository;

import com.resolution.platform.entity.Recommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {
    List<Recommendation> findBySupportRequestIdOrderByRelevanceScoreDesc(Long supportRequestId);
    void deleteBySupportRequestId(Long supportRequestId);

    @org.springframework.data.jpa.repository.Query("SELECT r.article.title, COUNT(r) FROM Recommendation r GROUP BY r.article.title ORDER BY COUNT(r) DESC")
    List<Object[]> findMostRecommendedArticles();
}
