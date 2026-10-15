package com.resolution.platform.service;

import com.resolution.platform.entity.KnowledgeArticle;
import com.resolution.platform.entity.KnowledgeCategory;
import com.resolution.platform.exception.ResourceNotFoundException;
import com.resolution.platform.repository.KnowledgeArticleRepository;
import com.resolution.platform.repository.KnowledgeCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class KnowledgeArticleService {

    private final KnowledgeArticleRepository articleRepository;
    private final KnowledgeCategoryRepository categoryRepository;

    public KnowledgeArticleService(KnowledgeArticleRepository articleRepository,
                                  KnowledgeCategoryRepository categoryRepository) {
        this.articleRepository = articleRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<KnowledgeArticle> getAllArticles() {
        return articleRepository.findAll();
    }

    public List<KnowledgeArticle> getArticlesWithFilter(String search, Long categoryId, Boolean publishedOnly) {
        if (search != null && !search.isBlank()) {
            return articleRepository.searchArticles(search.trim());
        }
        if (categoryId != null && categoryId > 0) {
            return Boolean.TRUE.equals(publishedOnly)
                    ? articleRepository.findByCategoryIdAndPublishedTrue(categoryId)
                    : articleRepository.findByCategoryId(categoryId);
        }
        if (Boolean.TRUE.equals(publishedOnly)) {
            return articleRepository.findByPublishedTrue();
        }
        return articleRepository.findAll();
    }

    public KnowledgeArticle getArticleById(Long id) {
        return articleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Knowledge Article not found with id: " + id));
    }

    @Transactional
    public KnowledgeArticle createArticle(KnowledgeArticle article, Long categoryId) {
        KnowledgeCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));
        article.setCategory(category);
        return articleRepository.save(article);
    }

    @Transactional
    public KnowledgeArticle updateArticle(Long id, KnowledgeArticle updated, Long categoryId) {
        KnowledgeArticle article = getArticleById(id);
        if (categoryId != null) {
            KnowledgeCategory category = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));
            article.setCategory(category);
        }
        if (updated.getTitle() != null) article.setTitle(updated.getTitle());
        if (updated.getContent() != null) article.setContent(updated.getContent());
        if (updated.getIssueType() != null) article.setIssueType(updated.getIssueType());
        if (updated.getProduct() != null) article.setProduct(updated.getProduct());
        if (updated.getKeywords() != null) article.setKeywords(updated.getKeywords());
        article.setPublished(updated.isPublished());
        return articleRepository.save(article);
    }

    @Transactional
    public KnowledgeArticle togglePublishStatus(Long id) {
        KnowledgeArticle article = getArticleById(id);
        article.setPublished(!article.isPublished());
        return articleRepository.save(article);
    }

    public List<KnowledgeCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    public KnowledgeCategory createCategory(KnowledgeCategory category) {
        return categoryRepository.save(category);
    }
}
