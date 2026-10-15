package com.resolution.platform.service;

import com.resolution.platform.dto.FeedbackRequest;
import com.resolution.platform.dto.ResolutionRequest;
import com.resolution.platform.entity.*;
import com.resolution.platform.exception.ResourceNotFoundException;
import com.resolution.platform.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class ResolutionService {

    private final ResolutionRepository resolutionRepository;
    private final SupportRequestRepository supportRequestRepository;
    private final UserRepository userRepository;
    private final KnowledgeArticleRepository articleRepository;
    private final FeedbackRepository feedbackRepository;

    public ResolutionService(ResolutionRepository resolutionRepository,
                             SupportRequestRepository supportRequestRepository,
                             UserRepository userRepository,
                             KnowledgeArticleRepository articleRepository,
                             FeedbackRepository feedbackRepository) {
        this.resolutionRepository = resolutionRepository;
        this.supportRequestRepository = supportRequestRepository;
        this.userRepository = userRepository;
        this.articleRepository = articleRepository;
        this.feedbackRepository = feedbackRepository;
    }

    @Transactional
    public Resolution resolveTicket(ResolutionRequest request) {
        if (request.getTicketId() == null) {
            throw new IllegalArgumentException("Ticket ID is required to resolve a ticket.");
        }

        SupportRequest ticket = supportRequestRepository.findById(request.getTicketId())
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + request.getTicketId()));

        User agent = userRepository.findById(request.getAgentId())
                .orElseThrow(() -> new ResourceNotFoundException("Agent not found with id: " + request.getAgentId()));

        KnowledgeArticle article = articleRepository.findById(request.getArticleId())
                .orElseThrow(() -> new ResourceNotFoundException("Article not found with id: " + request.getArticleId()));

        // Check if resolution already exists, update or create new
        Resolution resolution = resolutionRepository.findBySupportRequestId(ticket.getId())
                .orElse(new Resolution());

        resolution.setSupportRequest(ticket);
        resolution.setAgent(agent);
        resolution.setArticle(article);
        resolution.setSolutionApplied(request.getSolutionApplied());
        resolution.setResolutionOutcome(request.getOutcome() != null ? request.getOutcome() : "SUCCESS");
        resolution.setResolvedAt(LocalDateTime.now());

        Resolution saved = resolutionRepository.save(resolution);

        // Mark ticket as RESOLVED
        ticket.setStatus("RESOLVED");
        if (ticket.getAssignedAgent() == null) {
            ticket.setAssignedAgent(agent);
        }
        ticket.setUpdatedAt(LocalDateTime.now());
        supportRequestRepository.save(ticket);

        return saved;
    }

    @Transactional
    public Feedback submitFeedback(FeedbackRequest request) {
        Resolution resolution = null;

        if (request.getResolutionId() != null) {
            resolution = resolutionRepository.findById(request.getResolutionId()).orElse(null);
        } else if (request.getTicketId() != null) {
            resolution = resolutionRepository.findBySupportRequestId(request.getTicketId()).orElse(null);
        }

        if (resolution == null) {
            throw new ResourceNotFoundException("Resolution not found for feedback submission.");
        }

        KnowledgeArticle article = articleRepository.findById(request.getArticleId())
                .orElseThrow(() -> new ResourceNotFoundException("Article not found with id: " + request.getArticleId()));

        Feedback feedback = feedbackRepository.findByResolutionId(resolution.getId())
                .orElse(new Feedback());

        feedback.setResolution(resolution);
        feedback.setArticle(article);
        feedback.setUseful(request.isUseful());
        feedback.setRating(request.getRating());
        feedback.setComments(request.getComments());
        feedback.setCreatedAt(LocalDateTime.now());

        return feedbackRepository.save(feedback);
    }

    public Resolution getResolutionForTicket(Long ticketId) {
        return resolutionRepository.findBySupportRequestId(ticketId)
                .orElse(null);
    }
}
