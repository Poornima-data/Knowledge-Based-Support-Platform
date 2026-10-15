package com.resolution.platform.recommendation;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class IssueClassifierServiceTest {

    private IssueClassifierService classifierService;

    @BeforeEach
    void setUp() {
        classifierService = new IssueClassifierService();
    }

    @Test
    void testClassifyPaymentFailure() {
        IssueClassifierService.ClassificationResult result =
                classifierService.classify("Payment failed", "My payment was deducted, but my order was not created.");

        assertEquals("PAYMENT", result.getCategory());
        assertEquals("PAYMENT_FAILURE", result.getIssueType());
        assertEquals("Checkout Portal", result.getProduct());
        assertEquals("HIGH", result.getPriority());
    }

    @Test
    void testClassifyPaymentPending() {
        IssueClassifierService.ClassificationResult result =
                classifierService.classify("Transaction pending", "My payment is stuck in pending status on checkout.");

        assertEquals("PAYMENT", result.getCategory());
        assertEquals("PAYMENT_PENDING", result.getIssueType());
        assertEquals("Checkout Portal", result.getProduct());
        assertEquals("HIGH", result.getPriority());
    }

    @Test
    void testClassifyAuthentication2FA() {
        IssueClassifierService.ClassificationResult result =
                classifierService.classify("Login issue", "Cannot login because 2FA verification OTP code is not received.");

        assertEquals("AUTHENTICATION", result.getCategory());
        assertEquals("LOGIN_2FA_ISSUE", result.getIssueType());
        assertEquals("User Account", result.getProduct());
        assertEquals("HIGH", result.getPriority());
    }

    @Test
    void testClassifyPasswordReset() {
        IssueClassifierService.ClassificationResult result =
                classifierService.classify("Forgot Password", "Password reset link expired when attempting to change password.");

        assertEquals("AUTHENTICATION", result.getCategory());
        assertEquals("PASSWORD_RESET", result.getIssueType());
        assertEquals("User Account", result.getProduct());
        assertEquals("MEDIUM", result.getPriority());
    }

    @Test
    void testClassifyShippingDelay() {
        IssueClassifierService.ClassificationResult result =
                classifierService.classify("Delivery Tracking", "Package courier shipping tracking has not updated in 3 days.");

        assertEquals("ORDER", result.getCategory());
        assertEquals("SHIPPING_DELAY", result.getIssueType());
        assertEquals("Logistics Platform", result.getProduct());
        assertEquals("MEDIUM", result.getPriority());
    }

    @Test
    void testClassifyAppCrash() {
        IssueClassifierService.ClassificationResult result =
                classifierService.classify("App Freeze", "Mobile app crash occurs every time I open the checkout page.");

        assertEquals("SOFTWARE", result.getCategory());
        assertEquals("APP_CRASH", result.getIssueType());
        assertEquals("Mobile App", result.getProduct());
        assertEquals("HIGH", result.getPriority());
    }

    @Test
    void testClassifyUnmatchedGracefully() {
        IssueClassifierService.ClassificationResult result =
                classifierService.classify("Store Inquiry", "What are the holiday store hours for this location?");

        assertEquals("UNCERTAIN", result.getCategory());
        assertEquals("GENERAL_INQUIRY", result.getIssueType());
        assertEquals("General Support", result.getProduct());
        assertEquals("MEDIUM", result.getPriority());
    }
}
