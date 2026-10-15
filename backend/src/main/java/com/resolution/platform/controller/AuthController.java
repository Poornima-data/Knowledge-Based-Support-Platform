package com.resolution.platform.controller;

import com.resolution.platform.dto.LoginRequest;
import com.resolution.platform.dto.LoginResponse;
import com.resolution.platform.dto.RegisterCustomerRequest;
import com.resolution.platform.entity.Customer;
import com.resolution.platform.entity.User;
import com.resolution.platform.repository.CustomerRepository;
import com.resolution.platform.repository.UserRepository;
import com.resolution.platform.security.JwtTokenProvider;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthController(UserRepository userRepository,
                          CustomerRepository customerRepository,
                          PasswordEncoder passwordEncoder,
                          JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/login")
    @Transactional
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername().trim());

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            boolean passwordMatches = false;

            // Check if stored password is a BCrypt hash
            if (user.getPassword().startsWith("$2a$") || user.getPassword().startsWith("$2b$")) {
                passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());
            } else {
                // Backward-compatible check for plain-text seed data, then upgrade to BCrypt
                if (user.getPassword().equals(request.getPassword())) {
                    passwordMatches = true;
                    user.setPassword(passwordEncoder.encode(request.getPassword()));
                    userRepository.save(user);
                }
            }

            if (passwordMatches) {
                // Role verification if requested specifically from login portal tab
                if (request.getRequiredRole() != null && !request.getRequiredRole().isBlank()) {
                    String reqRole = request.getRequiredRole().toUpperCase();
                    if ("AGENT".equals(reqRole) && "CUSTOMER".equals(user.getRole())) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(new LoginResponse(false, "This is a Customer account. Please use the Customer Login portal.", null, null, null, null, null, null, null, null));
                    }
                    if ("CUSTOMER".equals(reqRole) && ("AGENT".equals(user.getRole()) || "ADMIN".equals(user.getRole()))) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(new LoginResponse(false, "This is a Support Agent/Admin account. Please use Support Agent Login.", null, null, null, null, null, null, null, null));
                    }
                }

                String token = tokenProvider.generateToken(user);
                Long customerId = (user.getCustomer() != null) ? user.getCustomer().getId() : null;
                String email = (user.getCustomer() != null) ? user.getCustomer().getEmail() : user.getUsername();
                String company = (user.getCustomer() != null) ? user.getCustomer().getCompany() : null;

                LoginResponse response = new LoginResponse(
                        true,
                        "Login successful",
                        token,
                        user.getId(),
                        user.getUsername(),
                        user.getFullName(),
                        user.getRole(),
                        customerId,
                        email,
                        company
                );
                return ResponseEntity.ok(response);
            }
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new LoginResponse(false, "Invalid username or password", null, null, null, null, null, null, null, null));
    }

    @PostMapping("/register-customer")
    @Transactional
    public ResponseEntity<LoginResponse> registerCustomer(@Valid @RequestBody RegisterCustomerRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        // Check if username/email already exists
        if (userRepository.findByUsername(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new LoginResponse(false, "An account with this email already exists", null, null, null, null, null, null, null, null));
        }

        // Find or create customer entity
        Customer customer = customerRepository.findByEmail(email).orElse(null);
        if (customer == null) {
            customer = new Customer();
            customer.setName(request.getName().trim());
            customer.setEmail(email);
            customer.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
            customer.setCompany(request.getCompany() != null && !request.getCompany().isBlank() ? request.getCompany().trim() : "Individual User");
            customer = customerRepository.save(customer);
        }

        // Create User entity
        User user = new User();
        user.setUsername(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getName().trim());
        user.setRole("CUSTOMER");
        user.setCustomer(customer);
        User savedUser = userRepository.save(user);

        // Generate JWT token
        String token = tokenProvider.generateToken(savedUser);

        LoginResponse response = new LoginResponse(
                true,
                "Customer registration successful",
                token,
                savedUser.getId(),
                savedUser.getUsername(),
                savedUser.getFullName(),
                savedUser.getRole(),
                customer.getId(),
                customer.getEmail(),
                customer.getCompany()
        );

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/me")
    public ResponseEntity<LoginResponse> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Optional<User> userOpt = userRepository.findByUsername(authentication.getName());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        User user = userOpt.get();
        Long customerId = (user.getCustomer() != null) ? user.getCustomer().getId() : null;
        String email = (user.getCustomer() != null) ? user.getCustomer().getEmail() : user.getUsername();
        String company = (user.getCustomer() != null) ? user.getCustomer().getCompany() : null;

        LoginResponse response = new LoginResponse(
                true,
                "Authenticated",
                null,
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getRole(),
                customerId,
                email,
                company
        );
        return ResponseEntity.ok(response);
    }
}
