package com.resolution.platform.controller;

import com.resolution.platform.dto.CustomerSummaryDto;
import com.resolution.platform.dto.RecommendationResponse;
import com.resolution.platform.dto.TicketCreateRequest;
import com.resolution.platform.entity.SupportRequest;
import com.resolution.platform.entity.User;
import com.resolution.platform.recommendation.RecommendationService;
import com.resolution.platform.repository.UserRepository;
import com.resolution.platform.security.CustomUserDetails;
import com.resolution.platform.service.SupportRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class SupportRequestController {

    private final SupportRequestService ticketService;
    private final RecommendationService recommendationService;
    private final UserRepository userRepository;

    public SupportRequestController(SupportRequestService ticketService,
                                    RecommendationService recommendationService,
                                    UserRepository userRepository) {
        this.ticketService = ticketService;
        this.recommendationService = recommendationService;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(Authentication authentication) {
        if (authentication == null) return null;
        if (authentication.getPrincipal() instanceof CustomUserDetails customUserDetails) {
            return customUserDetails.getUser();
        }
        return userRepository.findByUsername(authentication.getName()).orElse(null);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<List<SupportRequest>> getAllTickets(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String assignment,
            Authentication authentication) {
        User currentUser = getAuthenticatedUser(authentication);
        Long agentId = (currentUser != null) ? currentUser.getId() : null;

        if (status != null || category != null || priority != null || assignment != null) {
            return ResponseEntity.ok(ticketService.getFilteredTickets(status, category, priority, assignment, agentId));
        }
        return ResponseEntity.ok(ticketService.getAllTickets());
    }

    @GetMapping("/my-tickets")
    public ResponseEntity<List<SupportRequest>> getMyTickets(Authentication authentication) {
        User currentUser = getAuthenticatedUser(authentication);
        if (currentUser == null || currentUser.getCustomer() == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(ticketService.getTicketsForCustomer(currentUser.getCustomer().getId()));
    }

    @GetMapping("/my-summary")
    public ResponseEntity<CustomerSummaryDto> getMySummary(Authentication authentication) {
        User currentUser = getAuthenticatedUser(authentication);
        if (currentUser == null || currentUser.getCustomer() == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(ticketService.getCustomerSummary(currentUser.getCustomer().getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SupportRequest> getTicketById(@PathVariable Long id, Authentication authentication) {
        User currentUser = getAuthenticatedUser(authentication);
        SupportRequest ticket = ticketService.getTicketById(id);

        // Security check: if customer, ensure ticket belongs to them
        if (currentUser != null && "CUSTOMER".equalsIgnoreCase(currentUser.getRole())) {
            if (currentUser.getCustomer() == null || 
                !currentUser.getCustomer().getId().equals(ticket.getCustomer().getId())) {
                throw new AccessDeniedException("Access denied: You can only view your own support tickets.");
            }
        }

        return ResponseEntity.ok(ticket);
    }

    @PostMapping
    public ResponseEntity<SupportRequest> createTicket(@Valid @RequestBody TicketCreateRequest request,
                                                       Authentication authentication) {
        User currentUser = getAuthenticatedUser(authentication);
        SupportRequest created = ticketService.createTicket(request, currentUser);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/{id}/recommendations")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<List<RecommendationResponse>> getRecommendations(@PathVariable Long id) {
        List<RecommendationResponse> recommendations = recommendationService.getRecommendationsForTicket(id);
        return ResponseEntity.ok(recommendations);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<SupportRequest> assignTicket(@PathVariable Long id,
                                                       @RequestParam(required = false) Long agentId,
                                                       Authentication authentication) {
        User currentUser = getAuthenticatedUser(authentication);
        Long targetAgentId = (agentId != null) ? agentId : (currentUser != null ? currentUser.getId() : null);
        if (targetAgentId == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(ticketService.assignTicket(id, targetAgentId));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<SupportRequest> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(ticketService.updateStatus(id, status));
    }
}
