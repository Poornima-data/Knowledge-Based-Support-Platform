package com.resolution.platform.repository;

import com.resolution.platform.entity.Resolution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResolutionRepository extends JpaRepository<Resolution, Long> {
    Optional<Resolution> findBySupportRequestId(Long supportRequestId);

    @Query("SELECT r.article.title, COUNT(r) FROM Resolution r GROUP BY r.article.title ORDER BY COUNT(r) DESC")
    List<Object[]> findMostUsedArticles();
}
