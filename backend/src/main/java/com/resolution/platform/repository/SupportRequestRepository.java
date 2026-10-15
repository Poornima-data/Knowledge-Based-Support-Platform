package com.resolution.platform.repository;

import com.resolution.platform.entity.SupportRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupportRequestRepository extends JpaRepository<SupportRequest, Long> {
    Optional<SupportRequest> findByTicketNumber(String ticketNumber);
    List<SupportRequest> findAllByOrderByCreatedAtDesc();
    List<SupportRequest> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<SupportRequest> findByAssignedAgentIdOrderByCreatedAtDesc(Long agentId);
    List<SupportRequest> findByAssignedAgentIsNullOrderByCreatedAtDesc();
    List<SupportRequest> findByStatusOrderByCreatedAtDesc(String status);
    List<SupportRequest> findByCategoryOrderByCreatedAtDesc(String category);
    List<SupportRequest> findByPriorityOrderByCreatedAtDesc(String priority);

    long countByCustomerId(Long customerId);
    long countByCustomerIdAndStatus(Long customerId, String status);
    long countByAssignedAgentId(Long agentId);
    long countByStatus(String status);

    @Query("SELECT s.category, COUNT(s) FROM SupportRequest s GROUP BY s.category ORDER BY COUNT(s) DESC")
    List<Object[]> findCategoryDistribution();

    @Query("SELECT s.issueType, COUNT(s) FROM SupportRequest s GROUP BY s.issueType ORDER BY COUNT(s) DESC")
    List<Object[]> findMostCommonIssueTypes();
}
