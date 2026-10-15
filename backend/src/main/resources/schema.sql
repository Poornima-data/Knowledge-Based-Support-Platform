-- ========================================================
-- DATABASE SETUP SCRIPT FOR MYSQL WORKBENCH / MYSQL CLI
-- Execute this entire file in MySQL Workbench or via:
-- mysql -u root -p < schema.sql
-- ========================================================

CREATE DATABASE IF NOT EXISTS resolution_platform_db;
USE resolution_platform_db;

DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS resolutions;
DROP TABLE IF EXISTS recommendations;
DROP TABLE IF EXISTS support_requests;
DROP TABLE IF EXISTS knowledge_articles;
DROP TABLE IF EXISTS knowledge_categories;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS customers;

-- 1. CUSTOMERS
CREATE TABLE customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20),
    company VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. USERS (Support Agents, Admins, and Customers)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'AGENT', -- 'AGENT', 'ADMIN', 'CUSTOMER'
    customer_id BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

-- 3. KNOWLEDGE CATEGORIES
CREATE TABLE knowledge_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255)
);

-- 4. KNOWLEDGE ARTICLES
CREATE TABLE knowledge_articles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    issue_type VARCHAR(100) NOT NULL,
    product VARCHAR(100) NOT NULL,
    keywords VARCHAR(255) NOT NULL,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES knowledge_categories(id) ON DELETE CASCADE
);

-- 5. SUPPORT REQUESTS (TICKETS)
CREATE TABLE support_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    assigned_agent_id BIGINT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    issue_type VARCHAR(100) NOT NULL,
    product VARCHAR(100) NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_agent_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. RECOMMENDATIONS
CREATE TABLE recommendations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    support_request_id BIGINT NOT NULL,
    article_id BIGINT NOT NULL,
    relevance_score INT NOT NULL,
    recommended_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (support_request_id) REFERENCES support_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES knowledge_articles(id) ON DELETE CASCADE
);

-- 7. RESOLUTIONS
CREATE TABLE resolutions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    support_request_id BIGINT NOT NULL UNIQUE,
    agent_id BIGINT NOT NULL,
    article_id BIGINT NOT NULL,
    solution_applied TEXT NOT NULL,
    resolution_outcome VARCHAR(50) NOT NULL DEFAULT 'SUCCESS',
    resolved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (support_request_id) REFERENCES support_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES knowledge_articles(id) ON DELETE CASCADE
);

-- 8. FEEDBACK
CREATE TABLE feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    resolution_id BIGINT NOT NULL,
    article_id BIGINT NOT NULL,
    is_useful BOOLEAN NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resolution_id) REFERENCES resolutions(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES knowledge_articles(id) ON DELETE CASCADE
);

-- ========================================================
-- SEED DATA
-- ========================================================

-- Insert Customers
INSERT INTO customers (id, name, email, phone, company) VALUES
(1, 'Alice Smith', 'alice@acme.com', '+1-555-0101', 'Acme Corporation'),
(2, 'Bob Brown', 'bob@globex.com', '+1-555-0102', 'Globex Industries'),
(3, 'Bruce Wayne', 'bruce@wayne.com', '+1-555-0103', 'Wayne Tech'),
(4, 'David Miller', 'david.miller@gmail.com', '+1-555-0104', 'Retail Individual');

-- Insert Users (Agents, Admin, and Customers)
-- Password for all seed users is 'password123'
INSERT INTO users (id, username, password, full_name, role, customer_id) VALUES
(1, 'agent_john', '$2a$10$7Z2v8xUqLz6tY8Z9X2mQxe1Y4vH7rK9W8bO4tP3yL1mN2kQ3xV1aG', 'John Doe', 'AGENT', NULL),
(2, 'agent_sarah', '$2a$10$7Z2v8xUqLz6tY8Z9X2mQxe1Y4vH7rK9W8bO4tP3yL1mN2kQ3xV1aG', 'Sarah Jenkins', 'AGENT', NULL),
(3, 'admin_alex', '$2a$10$7Z2v8xUqLz6tY8Z9X2mQxe1Y4vH7rK9W8bO4tP3yL1mN2kQ3xV1aG', 'Alex Martin', 'ADMIN', NULL),
(4, 'alice@acme.com', '$2a$10$7Z2v8xUqLz6tY8Z9X2mQxe1Y4vH7rK9W8bO4tP3yL1mN2kQ3xV1aG', 'Alice Smith', 'CUSTOMER', 1),
(5, 'bob@globex.com', '$2a$10$7Z2v8xUqLz6tY8Z9X2mQxe1Y4vH7rK9W8bO4tP3yL1mN2kQ3xV1aG', 'Bob Brown', 'CUSTOMER', 2),
(6, 'bruce@wayne.com', '$2a$10$7Z2v8xUqLz6tY8Z9X2mQxe1Y4vH7rK9W8bO4tP3yL1mN2kQ3xV1aG', 'Bruce Wayne', 'CUSTOMER', 3),
(7, 'david.miller@gmail.com', '$2a$10$7Z2v8xUqLz6tY8Z9X2mQxe1Y4vH7rK9W8bO4tP3yL1mN2kQ3xV1aG', 'David Miller', 'CUSTOMER', 4);

-- Knowledge Categories
INSERT INTO knowledge_categories (id, name, description) VALUES
(1, 'PAYMENT', 'Billing, invoices, credit card debits, refund issues'),
(2, 'AUTHENTICATION', 'Login, 2FA, password resets, token expirations'),
(3, 'ORDER', 'Order fulfillment, shipping delays, cancellations'),
(4, 'SOFTWARE', 'Application crashes, bugs, connectivity, API errors');

-- Knowledge Articles
INSERT INTO knowledge_articles (id, category_id, title, content, issue_type, product, keywords, is_published) VALUES
(1, 1, 'Payment Deducted but Order Failed Reconciliation', 
 'When payment gateway reports success but order creation times out, verify the transaction reference in Gateway Dashboard. If authorized, trigger manual sync via Orders > Reconcile tool. If captured without order, initiate 24-hour auto-refund.', 
 'PAYMENT_FAILURE', 'Checkout Portal', 'payment, deducted, order failed, debited, refund, gateway', TRUE),

(2, 1, 'Resolving Pending Payment Gateway Timeouts', 
 'For transactions stuck in PENDING status for > 15 mins, advise customer to not initiate duplicate transfer. Check webhook logs for late response from banking partner.', 
 'PAYMENT_PENDING', 'Checkout Portal', 'payment, pending, timeout, webhook, bank delay', TRUE),

(3, 2, 'Steps to Reset Multi-Factor Authentication (2FA)', 
 'Verify customer identity via verified phone OTP. Once confirmed, navigate to Security Admin > Reset 2FA Token. The customer will receive an email to re-bind authenticator app.', 
 'LOGIN_2FA_ISSUE', 'User Account', 'login, 2fa, authenticator, reset, otp, password', TRUE),

(4, 2, 'Handling Password Reset Link Expiration', 
 'Password reset links expire in 15 minutes for security. Instruct customer to check Spam folder and click "Resend Activation/Reset Link". Clear browser cache if redirect loops.', 
 'PASSWORD_RESET', 'User Account', 'password, reset link, expired, login, token', TRUE),

(5, 3, 'Order Shipping Delayed Tracking Ingestion', 
 'If tracking ID is not showing movement after 48 hours of dispatch, verify courier partner API status. Escalate to Logistics Helpdesk with shipment manifest number.', 
 'SHIPPING_DELAY', 'Logistics Platform', 'shipping, delay, order, delivery, tracking, courier', TRUE),

(6, 4, 'Resolving Mobile App Crash on Checkout Screen', 
 'Advise user to clear application cache and verify app version >= 3.2.1. Ensure background storage permission is granted. If problem persists on Android 14, enable web fallback.', 
 'APP_CRASH', 'Mobile App', 'crash, freeze, checkout, mobile app, android, bug', TRUE);

-- Sample Tickets for Testing
INSERT INTO support_requests (id, ticket_number, customer_id, assigned_agent_id, title, description, category, issue_type, product, priority, status) VALUES
(1, 'TICK-100001', 1, 1, 'Payment deducted but order not generated', 'My money was deducted from credit card but the order screen says failed and no confirmation email received.', 'PAYMENT', 'PAYMENT_FAILURE', 'Checkout Portal', 'HIGH', 'RESOLVED'),
(2, 'TICK-100002', 1, NULL, 'Unable to receive 2FA verification code', 'I am trying to log in but the authenticator SMS OTP is never delivered to my registered phone.', 'AUTHENTICATION', 'LOGIN_2FA_ISSUE', 'User Account', 'HIGH', 'OPEN'),
(3, 'TICK-100003', 2, 1, 'Delivery tracking not updating for 3 days', 'The package was shipped on Monday but tracking number shows no movement for over 48 hours.', 'ORDER', 'SHIPPING_DELAY', 'Logistics Platform', 'MEDIUM', 'IN_PROGRESS'),
(4, 'TICK-100004', 3, NULL, 'Android app freezes upon clicking Pay Now', 'Whenever I click the checkout pay button on mobile app version 3.2, the screen turns blank and crashes.', 'SOFTWARE', 'APP_CRASH', 'Mobile App', 'HIGH', 'OPEN');

-- Sample Resolution for Ticket 1
INSERT INTO resolutions (id, support_request_id, agent_id, article_id, solution_applied, resolution_outcome, resolved_at) VALUES
(1, 1, 1, 1, 'Verified transaction in Gateway Dashboard, found authorized capture, triggered manual reconciliation and credited order #ORD-9821.', 'SUCCESS', CURRENT_TIMESTAMP);

-- Sample Feedback for Resolution 1
INSERT INTO feedback (id, resolution_id, article_id, is_useful, rating, comments, created_at) VALUES
(1, 1, 1, TRUE, 5, 'Perfect instructions for manual reconciliation tool in Gateway Dashboard.', CURRENT_TIMESTAMP);
