package com.resolution.platform.controller;

import com.resolution.platform.entity.KnowledgeArticle;
import com.resolution.platform.entity.KnowledgeCategory;
import com.resolution.platform.service.KnowledgeArticleService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/articles")
public class KnowledgeArticleController {

    private final KnowledgeArticleService articleService;

    public KnowledgeArticleController(KnowledgeArticleService articleService) {
        this.articleService = articleService;
    }

    @GetMapping
    public ResponseEntity<List<KnowledgeArticle>> getArticles(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean publishedOnly) {
        if (search != null || categoryId != null || publishedOnly != null) {
            return ResponseEntity.ok(articleService.getArticlesWithFilter(search, categoryId, publishedOnly));
        }
        return ResponseEntity.ok(articleService.getAllArticles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<KnowledgeArticle> getArticleById(@PathVariable Long id) {
        return ResponseEntity.ok(articleService.getArticleById(id));
    }

    @PostMapping
    public ResponseEntity<KnowledgeArticle> createArticle(@RequestBody KnowledgeArticle article,
                                                          @RequestParam Long categoryId) {
        KnowledgeArticle created = articleService.createArticle(article, categoryId);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<KnowledgeArticle> updateArticle(@PathVariable Long id,
                                                          @RequestBody KnowledgeArticle article,
                                                          @RequestParam(required = false) Long categoryId) {
        KnowledgeArticle updated = articleService.updateArticle(id, article, categoryId);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/{id}/publish")
    public ResponseEntity<KnowledgeArticle> togglePublishStatus(@PathVariable Long id) {
        KnowledgeArticle updated = articleService.togglePublishStatus(id);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/categories")
    public ResponseEntity<List<KnowledgeCategory>> getAllCategories() {
        return ResponseEntity.ok(articleService.getAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<KnowledgeCategory> createCategory(@RequestBody KnowledgeCategory category) {
        return new ResponseEntity<>(articleService.createCategory(category), HttpStatus.CREATED);
    }
}
