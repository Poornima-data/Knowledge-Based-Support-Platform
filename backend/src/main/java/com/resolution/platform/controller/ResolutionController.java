package com.resolution.platform.controller;

import com.resolution.platform.dto.FeedbackRequest;
import com.resolution.platform.dto.ResolutionRequest;
import com.resolution.platform.entity.Feedback;
import com.resolution.platform.entity.Resolution;
import com.resolution.platform.entity.SupportRequest;
import com.resolution.platform.entity.User;
import com.resolution.platform.repository.SupportRequestRepository;
import com.resolution.platform.repository.UserRepository;
import com.resolution.platform.security.CustomUserDetails;
import com.resolution.platform.service.ResolutionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resolutions")
public class ResolutionController {

    private final ResolutionService resolutionService;
    private final SupportRequestRepository supportRequestRepository;
    private final UserRepository userRepository;

    public ResolutionController(ResolutionService resolutionService,
                                SupportRequestRepository supportRequestRepository,
                                UserRepository userRepository) {
        this.resolutionService = resolutionService;
        this.supportRequestRepository = supportRequestRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(Authentication authentication) {
        if (authentication == null) return null;
        if (authentication.getPrincipal() instanceof CustomUserDetails customUserDetails) {
            return customUserDetails.getUser();
        }
        return userRepository.findByUsername(authentication.getName()).orElse(null);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<Resolution> resolveTicket(@Valid @RequestBody ResolutionRequest request,
                                                    Authentication authentication) {
        User currentUser = getAuthenticatedUser(authentication);
        if (request.getAgentId() == null && currentUser != null) {
            request.setAgentId(currentUser.getId());
        }
        Resolution resolution = resolutionService.resolveTicket(request);
        return new ResponseEntity<>(resolution, HttpStatus.CREATED);
    }

    @GetMapping("/ticket/{ticketId}")
    public ResponseEntity<Resolution> getResolutionForTicket(@PathVariable Long ticketId,
                                                             Authentication authentication) {
        User currentUser = getAuthenticatedUser(authentication);
        SupportRequest ticket = supportRequestRepository.findById(ticketId).orElse(null);

        if (ticket == null) {
            return ResponseEntity.notFound().build();
        }

        // Security check: if customer, ensure ticket belongs to them
        if (currentUser != null && "CUSTOMER".equalsIgnoreCase(currentUser.getRole())) {
            if (currentUser.getCustomer() == null ||
                !currentUser.getCustomer().getId().equals(ticket.getCustomer().getId())) {
                throw new AccessDeniedException("Access denied: You can only view resolutions for your own tickets.");
            }
        }

        Resolution resolution = resolutionService.getResolutionForTicket(ticketId);
        if (resolution == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(resolution);
    }

    @PostMapping("/feedback")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<Feedback> submitFeedback(@Valid @RequestBody FeedbackRequest request) {
        Feedback feedback = resolutionService.submitFeedback(request);
        return new ResponseEntity<>(feedback, HttpStatus.CREATED);
    }
}
