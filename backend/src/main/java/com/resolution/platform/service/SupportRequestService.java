package com.resolution.platform.service;

import com.resolution.platform.dto.CustomerSummaryDto;
import com.resolution.platform.dto.TicketCreateRequest;
import com.resolution.platform.entity.Customer;
import com.resolution.platform.entity.SupportRequest;
import com.resolution.platform.entity.User;
import com.resolution.platform.exception.ResourceNotFoundException;
import com.resolution.platform.recommendation.IssueClassifierService;
import com.resolution.platform.repository.CustomerRepository;
import com.resolution.platform.repository.SupportRequestRepository;
import com.resolution.platform.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SupportRequestService {

    private final SupportRequestRepository supportRequestRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final IssueClassifierService classifierService;

    public SupportRequestService(SupportRequestRepository supportRequestRepository,
                                 CustomerRepository customerRepository,
                                 UserRepository userRepository,
                                 IssueClassifierService classifierService) {
        this.supportRequestRepository = supportRequestRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
        this.classifierService = classifierService;
    }

    public List<SupportRequest> getAllTickets() {
        return supportRequestRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<SupportRequest> getFilteredTickets(String status, String category, String priority, String assignment, Long currentAgentId) {
        List<SupportRequest> all = supportRequestRepository.findAllByOrderByCreatedAtDesc();

        return all.stream()
                .filter(t -> status == null || status.isBlank() || status.equalsIgnoreCase("ALL") || t.getStatus().equalsIgnoreCase(status))
                .filter(t -> category == null || category.isBlank() || category.equalsIgnoreCase("ALL") || t.getCategory().equalsIgnoreCase(category))
                .filter(t -> priority == null || priority.isBlank() || priority.equalsIgnoreCase("ALL") || t.getPriority().equalsIgnoreCase(priority))
                .filter(t -> {
                    if (assignment == null || assignment.isBlank() || assignment.equalsIgnoreCase("ALL")) {
                        return true;
                    }
                    if ("UNASSIGNED".equalsIgnoreCase(assignment)) {
                        return t.getAssignedAgent() == null;
                    }
                    if ("ASSIGNED_TO_ME".equalsIgnoreCase(assignment)) {
                        return t.getAssignedAgent() != null && t.getAssignedAgent().getId().equals(currentAgentId);
                    }
                    if ("ASSIGNED".equalsIgnoreCase(assignment)) {
                        return t.getAssignedAgent() != null;
                    }
                    return true;
                })
                .collect(Collectors.toList());
    }

    public List<SupportRequest> getTicketsForCustomer(Long customerId) {
        return supportRequestRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    public CustomerSummaryDto getCustomerSummary(Long customerId) {
        long total = supportRequestRepository.countByCustomerId(customerId);
        long open = supportRequestRepository.countByCustomerIdAndStatus(customerId, "OPEN");
        long inProgress = supportRequestRepository.countByCustomerIdAndStatus(customerId, "IN_PROGRESS");
        long resolved = supportRequestRepository.countByCustomerIdAndStatus(customerId, "RESOLVED");

        return new CustomerSummaryDto(total, open, inProgress, resolved);
    }

    public SupportRequest getTicketById(Long id) {
        return supportRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
    }

    @Transactional
    public SupportRequest createTicket(TicketCreateRequest request, User currentUser) {
        Long targetCustomerId;

        // If logged-in user is a customer, always use their own customer ID
        if (currentUser != null && "CUSTOMER".equalsIgnoreCase(currentUser.getRole()) && currentUser.getCustomer() != null) {
            targetCustomerId = currentUser.getCustomer().getId();
        } else {
            targetCustomerId = request.getCustomerId();
        }

        if (targetCustomerId == null) {
            throw new IllegalArgumentException("Customer ID is required when creating a ticket.");
        }

        Customer customer = customerRepository.findById(targetCustomerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + targetCustomerId));

        // Run Rule-Based Auto Classification
        IssueClassifierService.ClassificationResult classification =
                classifierService.classify(request.getTitle(), request.getDescription());

        String product = (request.getProduct() != null && !request.getProduct().isBlank())
                ? request.getProduct()
                : classification.getProduct();

        String ticketNumber = "TICK-" + (System.currentTimeMillis() % 1000000);

        SupportRequest ticket = new SupportRequest();
        ticket.setTicketNumber(ticketNumber);
        ticket.setCustomer(customer);
        ticket.setTitle(request.getTitle());
        ticket.setDescription(request.getDescription());
        ticket.setCategory(classification.getCategory());
        ticket.setIssueType(classification.getIssueType());
        ticket.setProduct(product);
        ticket.setPriority(classification.getPriority());
        ticket.setStatus("OPEN");
        ticket.setCreatedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());

        return supportRequestRepository.save(ticket);
    }

    @Transactional
    public SupportRequest assignTicket(Long ticketId, Long agentId) {
        SupportRequest ticket = getTicketById(ticketId);
        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new ResourceNotFoundException("Agent not found with id: " + agentId));

        ticket.setAssignedAgent(agent);
        if ("OPEN".equals(ticket.getStatus())) {
            ticket.setStatus("IN_PROGRESS");
        }
        ticket.setUpdatedAt(LocalDateTime.now());
        return supportRequestRepository.save(ticket);
    }

    @Transactional
    public SupportRequest updateStatus(Long id, String status) {
        SupportRequest ticket = getTicketById(id);
        ticket.setStatus(status.toUpperCase());
        ticket.setUpdatedAt(LocalDateTime.now());
        return supportRequestRepository.save(ticket);
    }
}
