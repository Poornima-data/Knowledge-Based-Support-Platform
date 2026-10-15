package com.resolution.platform.recommendation;

import org.springframework.stereotype.Service;

import java.util.Locale;

/**
 * Rule-Based Issue Classifier
 * 
 * Inspects customer ticket text using keyword matching rules.
 * Assigns Category, Issue Type, Product, and Priority without heavy ML dependencies.
 * Perfect for explaining logic during MCA Viva.
 */
@Service
public class IssueClassifierService {

    public static class ClassificationResult {
        private String category;
        private String issueType;
        private String product;
        private String priority;

        public ClassificationResult(String category, String issueType, String product, String priority) {
            this.category = category;
            this.issueType = issueType;
            this.product = product;
            this.priority = priority;
        }

        public String getCategory() { return category; }
        public String getIssueType() { return issueType; }
        public String getProduct() { return product; }
        public String getPriority() { return priority; }
    }

    public ClassificationResult classify(String title, String description) {
        String text = (title + " " + description).toLowerCase(Locale.ROOT);

        // 1. PAYMENT ISSUES
        if (text.contains("payment") || text.contains("pay") || text.contains("deduct") || 
            text.contains("debit") || text.contains("charged") || text.contains("refund") || 
            text.contains("gateway") || text.contains("transaction") || text.contains("invoice")) {
            if (text.contains("failed") || text.contains("not created") || text.contains("not placed") ||
                text.contains("deducted but") || text.contains("debited but") || text.contains("failure")) {
                return new ClassificationResult("PAYMENT", "PAYMENT_FAILURE", "Checkout Portal", "HIGH");
            }
            if (text.contains("pending") || text.contains("timeout") || text.contains("stuck") || text.contains("processing")) {
                return new ClassificationResult("PAYMENT", "PAYMENT_PENDING", "Checkout Portal", "HIGH");
            }
            return new ClassificationResult("PAYMENT", "PAYMENT_FAILURE", "Checkout Portal", "HIGH");
        }

        // 2. AUTHENTICATION & LOGIN
        if (text.contains("login") || text.contains("log in") || text.contains("sign in") || 
            text.contains("password") || text.contains("2fa") || text.contains("mfa") || 
            text.contains("authenticator") || text.contains("otp") || text.contains("verification code")) {
            if (text.contains("2fa") || text.contains("mfa") || text.contains("authenticator") || 
                text.contains("otp") || text.contains("code") || text.contains("sms")) {
                return new ClassificationResult("AUTHENTICATION", "LOGIN_2FA_ISSUE", "User Account", "HIGH");
            }
            return new ClassificationResult("AUTHENTICATION", "PASSWORD_RESET", "User Account", "MEDIUM");
        }

        // 3. SHIPPING & ORDERS
        if (text.contains("ship") || text.contains("delivery") || text.contains("courier") || 
            text.contains("tracking") || text.contains("dispatch") || text.contains("parcel") || 
            text.contains("package") || text.contains("transit")) {
            return new ClassificationResult("ORDER", "SHIPPING_DELAY", "Logistics Platform", "MEDIUM");
        }

        // 4. CRASH & BUG (SOFTWARE)
        if (text.contains("crash") || text.contains("freeze") || text.contains("stopped working") || 
            text.contains("mobile app") || text.contains("blank screen") || text.contains("force close") || 
            text.contains("glitch") || text.contains("bug")) {
            return new ClassificationResult("SOFTWARE", "APP_CRASH", "Mobile App", "HIGH");
        }

        // Graceful fallback for unknown/unmatched issues: indicate uncertain classification
        return new ClassificationResult("UNCERTAIN", "GENERAL_INQUIRY", "General Support", "MEDIUM");
    }
}
