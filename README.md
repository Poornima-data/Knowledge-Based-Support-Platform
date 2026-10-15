# Customer Service Knowledge-Based Resolution Platform

A full-stack, enterprise-grade customer support platform built with **Spring Boot 3**, **MySQL 8.0**, and **React 18 + Vite**. The platform provides intelligent, rule-based ticket classification, automatic article recommendations powered by a scoring engine, separate role-based portals for **Customers** and **Support Agents**, and operational analytics computed from live database queries.

---

## 🏛️ Architecture Overview

- **Backend**: Java 17, Spring Boot 3.3.4
  - **Security**: Stateless JWT Authentication (`jjwt` 0.11.5) with BCrypt password hashing and role-based authorization (`ROLE_CUSTOMER`, `ROLE_AGENT`, `ROLE_ADMIN`).
  - **Persistence**: Spring Data JPA / Hibernate connecting to MySQL 8.0 (`resolution_platform_db`).
  - **Intelligence**:
    - **Rule-Based Issue Classifier**: Automatically classifies ticket category, issue type, product, and priority from problem description keywords, with graceful `UNCERTAIN` fallback.
    - **Recommendation Engine**: Scores knowledge base articles using the 40/30/20/10 Viva algorithm formulation (Category 40, Issue Type 30, Product 20, Keywords 10; max 100).
- **Frontend**: React 18, Vite 5, Lucide Icons, and Vanilla CSS design tokens.
  - Dual-portal authentication experience with quick demo access chips.
  - Dedicated Customer Dashboard with live diagnostics preview and resolution viewing.
  - Dedicated Support Agent Console with queue filtering, interactive recommendation scoring workspace, resolution submission, feedback recording, knowledge base management, and real-time operational analytics.

---

## 🔐 Credentials & Quick Demo Access

| Portal | Username / Email | Password | Role / Details |
|---|---|---|---|
| **Customer Portal** | `alice@acme.com` | `customer123` | Alice Smith (Acme Corporation) |
| **Customer Portal** | `bob@globex.com` | `customer123` | Bob Brown (Globex Industries) |
| **Customer Portal** | `bruce@wayne.com` | `customer123` | Bruce Wayne (Wayne Tech) |
| **Customer Portal** | *Self-Registration* | *Custom* | Use the "New Customer? Register" tab on login |
| **Support Agent** | `agent_john` | `agent123` | John Doe (Support Specialist) |
| **Support Agent** | `agent_sarah` | `agent123` | Sarah Jenkins (Support Specialist) |
| **Admin** | `admin_alex` | `admin123` | Alex Martin (Support Lead / Administrator) |

---

## 🚀 Getting Started

### 1. Database Setup (MySQL 8.0)
The database script is located at [`database_setup.sql`](file:///c:/Users/USER/Downloads/ANP%20-%20Copy/ANP%20-%20Copy/database_setup.sql).
Run via MySQL Command Line or Workbench:
```powershell
mysql -u root -p < database_setup.sql
```
*Database credentials configured in `backend/src/main/resources/application.properties`:*
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/resolution_platform_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=neha@root0304
```

### 2. Run the Spring Boot Backend
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
*Backend runs on: `http://localhost:8080`*

### 3. Run the React Frontend
```powershell
cd frontend
npm install
npm run dev
```
*Frontend runs on: `http://localhost:5173`*

---

## 🧪 Testing & Verification

### Run Backend Unit Tests (JUnit 5 + Mockito)
```powershell
cd backend
.\mvnw.cmd test
```
- `IssueClassifierServiceTest`: 7 unit tests (classification accuracy & `UNCERTAIN` fallback)
- `ArticleScorerTest`: 4 unit tests (full match 100/100, partial match, zero match, keyword scoring)
- `RecommendationServiceTest`: Mockito unit tests for article filtering (&ge;10 score threshold) and descending ranking.

### Run Automated End-to-End System Audit (50 Tests)
```powershell
node e2e_verification.js
```
*Verifies 10 core functional areas:*
1. Customer Login & Portal Enforcement
2. Support Agent Login & Portal Enforcement
3. Customer Self-Registration & Duplicate Email Prevention (409 Conflict)
4. Role-Based Access Control (RBAC 403 Forbidden enforcement)
5. Customer Ticket Creation & Automatic Keyword Classification
6. Agent Queue Management & Recommendation Engine Scoring
7. Resolution Submission & Article Feedback (MySQL persistence)
8. Customer Resolution Retrieval & Cross-Customer Isolation
9. Knowledge Base Directory Management (Search, Category Filter, Publish/Retire toggle)
10. Live Database Operations Analytics (Resolution rates, average times, category breakdown, top recommended articles)

---

## 📊 Core Features & Functionality

### 1. Separate Customer and Agent Logins
- Dual-portal switcher clearly separates customer ticketing from internal support operations.
- Backend strictly validates role portals: customers attempting to access agent endpoints or logins receive HTTP 403 Forbidden.
- Password hashes use BCrypt with automatic backward-compatible migration for seed passwords.

### 2. Customer Dashboard
- Metric cards showing personal ticket counts (Total, Open, In Progress, Resolved).
- **Live System Diagnostics**: Dynamic client preview that determines Category, Issue Type, and Priority as the customer types their problem description.
- **My Tickets Table**: Track ticket progression (`OPEN` &rarr; `IN_PROGRESS` &rarr; `RESOLVED`).
- **Verified Resolution View**: View official agent solution notes and reference knowledge articles for closed tickets.

### 3. Support Agent Console
- **Workload Management**: Summary KPI cards and multi-criteria filters (Status, Category, Priority, and Assignment: All, Assigned to Me, Unassigned).
- **One-Click Claim**: Quickly assign open tickets to the authenticated agent.
- **Viva Recommendation Engine**: Real-time scoring of published articles using the formula:
  $$\text{Score} = \text{Category}(40) + \text{IssueType}(30) + \text{Product}(20) + \text{Keywords}(10)$$
- **Integrated Resolution Form**: Pre-fills from recommended articles, records outcome (`SUCCESS`, `PARTIAL`, `WORKAROUND`, `UNRESOLVED`), and saves article effectiveness feedback (1-5 stars, usefulness flag, comments).
- **Knowledge Base Directory**: Full management interface to create, edit, and toggle articles between `PUBLISHED` and `RETIRED`.
- **Operations Analytics**: Real database calculations for resolution success rates, average resolution time in minutes, category breakdown, and most recommended articles.
