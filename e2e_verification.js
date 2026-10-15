// e2e_verification.js
const http = require('http');

const BASE_URL = 'http://localhost:8080/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const text = await response.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch (e) {
    data = text;
  }

  return { status: response.status, ok: response.ok, data };
}

async function runTests() {
  console.log('===============================================================');
  console.log('   STARTING AUTOMATED END-TO-END SYSTEM FUNCTIONALITY AUDIT   ');
  console.log('===============================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Customer Login Test
    console.log('--- 1. CUSTOMER LOGIN & PORTAL ENFORCEMENT ---');
    const custLoginRes = await request('/auth/login', {
      method: 'POST',
      body: { username: 'alice@acme.com', password: 'customer123', requiredRole: 'CUSTOMER' }
    });
    assert(custLoginRes.status === 200 && custLoginRes.data.success, 'Customer alice@acme.com login succeeded');
    const custToken = custLoginRes.data.token;
    assert(!!custToken, 'JWT token returned for customer');
    assert(custLoginRes.data.role === 'CUSTOMER', 'Customer role returned as CUSTOMER');

    // Portal mismatch test: customer attempting agent portal
    const custInAgentPortal = await request('/auth/login', {
      method: 'POST',
      body: { username: 'alice@acme.com', password: 'customer123', requiredRole: 'AGENT' }
    });
    assert(custInAgentPortal.status === 403, 'Customer rejected when trying to login via Agent Portal (403 Forbidden)');

    // 2. Agent Login Test
    console.log('\n--- 2. SUPPORT AGENT LOGIN & PORTAL ENFORCEMENT ---');
    const agentLoginRes = await request('/auth/login', {
      method: 'POST',
      body: { username: 'agent_john', password: 'agent123', requiredRole: 'AGENT' }
    });
    assert(agentLoginRes.status === 200 && agentLoginRes.data.success, 'Agent agent_john login succeeded');
    const agentToken = agentLoginRes.data.token;
    assert(!!agentToken, 'JWT token returned for agent');
    assert(agentLoginRes.data.role === 'AGENT', 'Agent role returned as AGENT');

    // Portal mismatch test: agent attempting customer portal
    const agentInCustPortal = await request('/auth/login', {
      method: 'POST',
      body: { username: 'agent_john', password: 'agent123', requiredRole: 'CUSTOMER' }
    });
    assert(agentInCustPortal.status === 403, 'Agent rejected when trying to login via Customer Portal (403 Forbidden)');

    // 3. Customer Self-Registration
    console.log('\n--- 3. CUSTOMER SELF-REGISTRATION ---');
    const uniqueEmail = `test_${Date.now()}@acmesystems.com`;
    const regRes = await request('/auth/register-customer', {
      method: 'POST',
      body: {
        name: 'Emma Watson',
        email: uniqueEmail,
        password: 'password123',
        company: 'Acme Systems Inc',
        phone: '+1-555-0199'
      }
    });
    assert(regRes.status === 201 && regRes.data.success, `Customer registration succeeded for ${uniqueEmail}`);
    const regCustToken = regRes.data.token;
    assert(!!regCustToken, 'JWT token issued immediately upon registration');

    // Duplicate email registration should fail with 409 Conflict
    const dupRes = await request('/auth/register-customer', {
      method: 'POST',
      body: {
        name: 'Duplicate Emma',
        email: uniqueEmail,
        password: 'password123',
        company: 'Acme Systems Inc'
      }
    });
    assert(dupRes.status === 409, 'Duplicate customer registration correctly rejected with 409 Conflict');

    // 4. Role-Based Access Control (Security Isolation)
    console.log('\n--- 4. ROLE-BASED ACCESS CONTROL ENFORCEMENT ---');
    // Customer cannot view agent queue
    const custAgentQueue = await request('/tickets', {
      headers: { Authorization: `Bearer ${custToken}` }
    });
    assert(custAgentQueue.status === 403, 'Customer access to /api/tickets queue denied (403 Forbidden)');

    // Customer cannot view analytics
    const custAnalytics = await request('/analytics/summary', {
      headers: { Authorization: `Bearer ${custToken}` }
    });
    assert(custAnalytics.status === 403, 'Customer access to /api/analytics/summary denied (403 Forbidden)');

    // Customer cannot submit resolutions
    const custResolution = await request('/resolutions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${custToken}` },
      body: { supportRequestId: 1, solutionApplied: 'Unauthorized hack' }
    });
    assert(custResolution.status === 403, 'Customer access to /api/resolutions denied (403 Forbidden)');

    // 5. Customer Ticket Creation & Auto-Classification
    console.log('\n--- 5. TICKET CREATION & ISSUE AUTO-CLASSIFICATION ---');
    const newTicketRes = await request('/tickets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${custToken}` },
      body: {
        title: 'Payment deducted but transaction order failed on checkout',
        description: 'Payment was charged and deducted via stripe gateway, but no order confirmation appeared.',
        product: 'Checkout Portal'
      }
    });
    assert(newTicketRes.status === 201, 'Customer created ticket successfully (201 Created)');
    const createdTicket = newTicketRes.data;
    assert(createdTicket.category === 'PAYMENT', `Issue classified as PAYMENT (got: ${createdTicket.category})`);
    assert(createdTicket.issueType === 'PAYMENT_FAILURE', `Issue classified as PAYMENT_FAILURE (got: ${createdTicket.issueType})`);
    assert(createdTicket.priority === 'HIGH', `Priority determined as HIGH (got: ${createdTicket.priority})`);
    assert(createdTicket.status === 'OPEN', 'Ticket status initialized to OPEN');
    assert(createdTicket.customer.id === custLoginRes.data.customerId, 'Ticket correctly associated with authenticated customer');

    // Customer summary
    const custSummaryRes = await request('/tickets/my-summary', {
      headers: { Authorization: `Bearer ${custToken}` }
    });
    assert(custSummaryRes.status === 200, 'Customer summary retrieved');
    assert(custSummaryRes.data.totalTickets > 0, `Customer total tickets: ${custSummaryRes.data.totalTickets}`);

    // Customer tickets
    const myTicketsRes = await request('/tickets/my-tickets', {
      headers: { Authorization: `Bearer ${custToken}` }
    });
    assert(myTicketsRes.status === 200 && Array.isArray(myTicketsRes.data), 'Customer my-tickets retrieved array');
    const foundMyTicket = myTicketsRes.data.find(t => t.id === createdTicket.id);
    assert(!!foundMyTicket, 'Newly created ticket visible in customer tickets list');

    // 6. Agent Ticket Management & Viva Recommendation Engine
    console.log('\n--- 6. AGENT QUEUE & VIVA RECOMMENDATION ENGINE ---');
    // Agent gets all tickets
    const agentTicketsRes = await request('/tickets', {
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assert(agentTicketsRes.status === 200 && Array.isArray(agentTicketsRes.data), 'Agent successfully retrieved full ticket queue');

    // Agent claims ticket
    const claimRes = await request(`/tickets/${createdTicket.id}/assign?agentId=${agentLoginRes.data.userId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assert(claimRes.status === 200, `Agent claimed ticket #SR-${createdTicket.id}`);
    assert(claimRes.data.assignedAgent.id === agentLoginRes.data.userId, 'Ticket assignedAgent reflects current agent');
    assert(claimRes.data.status === 'IN_PROGRESS', 'Ticket auto-transitioned to IN_PROGRESS upon claim');

    // Agent fetches recommendations
    const recsRes = await request(`/tickets/${createdTicket.id}/recommendations`, {
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assert(recsRes.status === 200 && Array.isArray(recsRes.data), 'Recommendation engine executed for ticket');
    assert(recsRes.data.length > 0, `Scoring engine returned ${recsRes.data.length} relevant articles`);
    const topRec = recsRes.data[0];
    console.log(`   Top Recommendation: "${topRec.title}" - Score: ${topRec.score}/100 [${topRec.scoreBreakdown}]`);
    assert(topRec.score >= 80, `Top recommended article has high relevance (Score: ${topRec.score} >= 80)`);
    assert(topRec.scoreBreakdown.includes('Category: 40/40'), 'Breakdown contains Category match 40/40');
    assert(topRec.scoreBreakdown.includes('IssueType: 30/30'), 'Breakdown contains IssueType match 30/30');

    // 7. Resolution Submission & Article Feedback
    console.log('\n--- 7. RESOLUTION SUBMISSION & FEEDBACK (MYSQL PERSISTENCE) ---');
    const resolveRes = await request('/resolutions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${agentToken}` },
      body: {
        supportRequestId: createdTicket.id,
        articleId: topRec.articleId,
        agentId: agentLoginRes.data.userId,
        solutionApplied: 'Verified transaction gateway webhook logs. Re-synced payment token and credited customer cart order.',
        outcome: 'SUCCESS'
      }
    });
    assert(resolveRes.status === 201, 'Resolution saved to MySQL (201 Created)');
    assert((resolveRes.data?.resolutionOutcome || resolveRes.data?.outcome) === 'SUCCESS', 'Resolution outcome marked SUCCESS');

    // Submit Article Feedback
    const feedbackRes = await request('/resolutions/feedback', {
      method: 'POST',
      headers: { Authorization: `Bearer ${agentToken}` },
      body: {
        resolutionId: resolveRes.data?.id,
        ticketId: createdTicket.id,
        articleId: topRec.articleId,
        agentId: agentLoginRes.data.userId,
        rating: 5,
        isUseful: true,
        comments: 'Article troubleshooting guide resolved the customer payment discrepancy immediately.'
      }
    });
    assert(feedbackRes.status === 201, 'Article feedback saved to MySQL (Rating: 5/5, Useful: true)');

    // 8. Customer Viewing Verified Resolution
    console.log('\n--- 8. CUSTOMER RESOLUTION RETRIEVAL & ISOLATION ---');
    const custViewRes = await request(`/resolutions/ticket/${createdTicket.id}`, {
      headers: { Authorization: `Bearer ${custToken}` }
    });
    assert(custViewRes.status === 200, 'Customer successfully viewed resolution for their ticket');
    assert(custViewRes.data?.solutionApplied?.includes('Verified transaction gateway'), 'Customer sees verified solution applied text');
    const linkedArticle = custViewRes.data?.article || custViewRes.data?.appliedArticle;
    assert(linkedArticle && linkedArticle.id === topRec.articleId, 'Customer sees applied Knowledge Base article reference');

    // Isolation check: another customer (Emma) trying to view Alex's ticket resolution
    const emmaViewRes = await request(`/resolutions/ticket/${createdTicket.id}`, {
      headers: { Authorization: `Bearer ${regCustToken}` }
    });
    assert(emmaViewRes.status === 403, 'Unauthorized customer rejected with 403 when trying to view other customer ticket resolution');

    // 9. Knowledge Article Management
    console.log('\n--- 9. KNOWLEDGE BASE MANAGEMENT ---');
    const catRes = await request('/articles/categories');
    assert(catRes.status === 200 && catRes.data.length > 0, `Retrieved ${catRes.data.length} categories`);

    // Create new article
    const newArtRes = await request(`/articles?categoryId=${catRes.data[0].id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${agentToken}` },
      body: {
        title: 'Troubleshooting Cloud Session Disconnections',
        issueType: 'SESSION_TIMEOUT',
        product: 'Cloud Console',
        content: 'Check firewall idle timeout settings and update websocket keep-alive interval.',
        keywords: 'cloud, session, timeout, websocket',
        published: true
      }
    });
    assert(newArtRes.status === 201, 'Agent created new knowledge article (201 Created)');
    const createdArtId = newArtRes.data.id;

    // Toggle publish status
    const toggleRes = await request(`/articles/${createdArtId}/publish`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assert(toggleRes.status === 200 && toggleRes.data.published === false, 'Article successfully retired (published=false)');

    // 10. Operations Analytics
    console.log('\n--- 10. REAL DATABASE OPERATIONS ANALYTICS ---');
    const analyticsRes = await request('/analytics/summary', {
      headers: { Authorization: `Bearer ${agentToken}` }
    });
    assert(analyticsRes.status === 200, 'Analytics summary endpoint returned 200 OK');
    const aData = analyticsRes.data;
    const resRate = aData.totalTickets > 0 ? (aData.resolvedTickets / aData.totalTickets) * 100 : 0;
    console.log(`   Total Tickets: ${aData.totalTickets}, Resolved: ${aData.resolvedTickets}, Resolution Rate: ${resRate.toFixed(1)}%`);
    console.log(`   Article Effectiveness: ${aData.articleEffectivenessPercentage}%, Avg Rating: ${aData.averageRating}★, Avg Time: ${aData.averageResolutionTimeMinutes} min`);
    assert(aData.totalTickets > 0, 'Analytics total tickets > 0 (real DB count)');
    assert(aData.resolvedTickets > 0, 'Analytics resolved tickets > 0 (real DB count)');
    assert(aData.articleEffectivenessPercentage >= 0, 'Article effectiveness percentage computed');
    assert(aData.averageRating >= 1, 'Average rating computed from feedback');
    assert(aData.categoryDistribution && Object.keys(aData.categoryDistribution).length > 0, 'Category distribution computed from DB');
    assert(Array.isArray(aData.frequentlyRecommendedArticles) && aData.frequentlyRecommendedArticles.length > 0, 'Frequently recommended articles calculated from DB');

    console.log('\n===============================================================');
    console.log(`   AUDIT COMPLETE: ${passed} PASSED, ${failed} FAILED`);
    console.log('===============================================================');
  } catch (err) {
    console.error('Unexpected error running audit:', err);
  }
}

runTests();
