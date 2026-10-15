package com.resolution.platform.repository;

import com.resolution.platform.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    Optional<Feedback> findByResolutionId(Long resolutionId);
    List<Feedback> findByArticleId(Long articleId);

    @Query("SELECT AVG(f.rating) FROM Feedback f")
    Double getAverageFeedbackRating();

    @Query("SELECT COUNT(f) FROM Feedback f WHERE f.useful = true")
    long countUsefulFeedback();
}
