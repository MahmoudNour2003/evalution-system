# Employee Evaluation & Performance Management System

A robust, enterprise-grade full-stack performance appraisal platform. This system facilitates evaluation workflows between **Administrators**, **Evaluators**, **Reviewers**, and **Employees (Evaluatees)**, featuring a dynamic template-driven questionnaire engine, automated grade compilation, and interactive analytics.

---

## 🚀 Key Features

* **Role-Based Access Control (RBAC):** Customized dashboards and sidebar navigation layouts for four distinct roles:
  * 👑 **Admin:** Manages users, departments, evaluation templates (sections/criteria), and assigns evaluations.
  * 📝 **Evaluator:** Fills out assigned employee evaluations using a dynamic form wizard.
  * 🔍 **Reviewer:** Double-level audit flow to approve or reject submitted evaluations with written feedback.
  * 👤 **Evaluatee (Employee):** Accesses a personal dashboard to view finalized performance reports.
* **Dynamic Questionnaire Engine:** Evaluation forms render dynamically on the frontend based on the templates configured in the database (supporting **Rating Scales (1-5/1-10)**, **Yes/No toggles**, and **Text Areas**).
* **Automated Grading & Score Compilation:** A server-side calculation engine computes total scores, percentages, and maps them to qualitative grades (*Excellent*, *Very Good*, *Good*, *Pass*, *Fail*).
* **Interactive Analytics & Reports:** Full integration with ApexCharts for real-time visualization of:
  * Average performance scores grouped by department.
  * Monthly evaluation assignment trends.
  * Completion rate distributions (Pending, In Progress, Submitted, Reviewed).
* **Premium UX/UI Design:** Modern dark theme styling featuring glassmorphism, responsive Bootstrap grid layouts, loading spinners, toast notifications, and entry animations.

---

## 🛠️ Tech Stack

### Frontend (Angular Client)
* **Framework:** Angular 21 (Standalone Components & Signal-based state management).
* **Styling:** CSS3, SCSS variables, Bootstrap 5.3.
* **Libraries:** `ng-apexcharts` (data visualization), `ngx-toastr` (notifications), `ngx-spinner` (load overlays), `jwt-decode` (token parsing), `animate.css` (animations).

### Backend (Web API)
* **Framework:** .NET 10 ASP.NET Core Web API.
* **ORM:** Entity Framework Core (EF Core) with SQL Server database migrations.
* **Security:** JWT Bearer authentication with claims-based authorization policies.
* **Libraries:** AutoMapper (Entity-to-DTO mappings), BCrypt.Net-Next (secure password hashing).

---

## 🏗️ Architecture & Database Design

The system relies on a 10-table relational schema designed to support template reusability and historical tracking of evaluations.

```mermaid
classDiagram
    class User {
        int Id
        string FullName
        string Email
        int RoleId
        int DepartmentId
        bool IsActive
    }
    class Role {
        int Id
        string Name
    }
    class Department {
        int Id
        string Name
    }
    class EvaluationTemplate {
        int Id
        string Title
        bool IsActive
    }
    class EvaluationSection {
        int Id
        string Title
        int OrderNo
    }
    class EvaluationCriterion {
        int Id
        string Title
        string QuestionType
        decimal MaxScore
        decimal Weight
    }
    class EvaluationAssignment {
        int Id
        int EvaluatorId
        int EvaluateeId
        string Status
        DateTime DueDate
    }
    class EvaluationResponse {
        int Id
        int CriterionId
        decimal Score
        string TextAnswer
    }
    class EvaluationResult {
        int Id
        decimal TotalScore
        decimal Percentage
        string Grade
    }
    class EvaluationReview {
        int Id
        int ReviewerId
        string Status
        string ReviewComment
    }

    User --> Role : has
    User --> Department : belongs to
    EvaluationTemplate "1" --> "*" EvaluationSection : contains
    EvaluationSection "1" --> "*" EvaluationCriterion : contains
    EvaluationAssignment --> EvaluationTemplate : based on
    EvaluationAssignment --> User : Evaluator/Evaluatee
    EvaluationAssignment "1" --> "*" EvaluationResponse : gathers
    EvaluationAssignment "1" --> "1" EvaluationResult : produces
    EvaluationAssignment "1" --> "0..1" EvaluationReview : reviewed by
```

---

## ⚙️ Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+) & npm
* [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
* SQL Server (LocalDB or standard instance)

### 1. Database Setup & Seeding
1. Open `EvaluationSystem.Api/appsettings.json` and update the connection string:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=EvaluationSystemDb;Trusted_Connection=True;"
   }
   ```
2. On startup, the API automatically runs pending migrations and seeds the database with roles, departments, test users, evaluation templates, and assignments.

### 2. Run the Backend API
```bash
cd EvaluationSystem.Api
dotnet run --urls=http://localhost:5000
```
*API Base URL will be hosted at:* `http://localhost:5000/api`

### 3. Run the Frontend Angular Client
```bash
cd EvaluationSystem.Angular
npm install --legacy-peer-deps
npm start
```
*Web App will be hosted at:* `http://localhost:4200`

---

## 🔑 Demo Credentials

To test the role-based workflows, use the credentials below (all accounts use the password **`Test@1234`**):

| Email | Role | Access Level |
|---|---|---|
| `admin@eval.com` | **Admin** | Managing users, templates, departments, and assignments. |
| `evaluator1@eval.com` | **Evaluator** | Filling out pending forms and rating employees. |
| `reviewer@eval.com` | **Reviewer** | Reviewing and approving/rejecting submitted evaluations. |
| `evaluatee1@eval.com` | **Evaluatee** | Viewing personal dashboard and finalized report cards. |

---

## 💼 CV Project Highlights

Add these bullet points to your **Resume / CV** to highlight your technical contributions:

* **Full-Stack Performance Platform:** Built an enterprise Employee Evaluation system using **Angular 21** (Standalone architecture, Signals, Reactive Forms) and **.NET 10 Web API** with **SQL Server**.
* **Dynamic Questionnaire Engine:** Developed a template-driven evaluation form engine that dynamically renders inputs (Rating sliders, Yes/No, Text) based on metadata configured in the database, validating and compiling results automatically.
* **Claims-Based JWT Security:** Configured secure authorization policies across controllers and frontend router guards using **JWT Bearer tokens** containing roles and department identifiers.
* **Interactive Analytics:** Designed an administrative dashboard using **ApexCharts** to visualize completion rates, monthly evaluation trends, and average performance scores grouped by department.
* **Automated Data Auditing:** Implemented a two-stage evaluation audit pipeline (Evaluator Submission $\rightarrow$ Reviewer Approval/Rejection with comments) incorporating transactional database triggers.
