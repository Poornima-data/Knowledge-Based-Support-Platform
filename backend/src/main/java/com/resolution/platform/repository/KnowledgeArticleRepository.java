package com.resolution.platform.repository;

import com.resolution.platform.entity.KnowledgeArticle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface KnowledgeArticleRepository extends JpaRepository<KnowledgeArticle, Long> {
    List<KnowledgeArticle> findByPublishedTrue();
    List<KnowledgeArticle> findByCategoryId(Long categoryId);
    List<KnowledgeArticle> findByCategoryIdAndPublishedTrue(Long categoryId);

    @org.springframework.data.jpa.repository.Query("SELECT a FROM KnowledgeArticle a WHERE " +
            "LOWER(a.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(a.content) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(a.keywords) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<KnowledgeArticle> searchArticles(@org.springframework.data.repository.query.Param("query") String query);
}
