using EvaluationSystem.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EvaluationSystem.Api.Data;

public static class SeedData
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        await context.Database.MigrateAsync();

        if (context.Roles.Any()) return;

        using var transaction = await context.Database.BeginTransactionAsync();
        try
        {
            // Roles
            var roles = new List<Role>
            {
                new() { Id = 1, Name = "Admin" },
                new() { Id = 2, Name = "Evaluator" },
                new() { Id = 3, Name = "Evaluatee" },
                new() { Id = 4, Name = "Reviewer" }
            };
            context.Roles.AddRange(roles);
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT Roles ON");
            await context.SaveChangesAsync();
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT Roles OFF");

            // Departments
            var departments = new List<Department>
            {
                new() { Id = 1, Name = "IT", Description = "Information Technology Department" },
                new() { Id = 2, Name = "HR", Description = "Human Resources Department" },
                new() { Id = 3, Name = "Finance", Description = "Finance Department" },
                new() { Id = 4, Name = "Operations", Description = "Operations Department" }
            };
            context.Departments.AddRange(departments);
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT Departments ON");
            await context.SaveChangesAsync();
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT Departments OFF");

            // Users (all passwords = Test@1234)
            var passwordHash = BCrypt.Net.BCrypt.HashPassword("Test@1234");
            var users = new List<User>
            {
                new() { Id = 1, FullName = "System Admin", Email = "admin@eval.com", PasswordHash = passwordHash, RoleId = 1, DepartmentId = 1 },
                new() { Id = 2, FullName = "John Evaluator", Email = "evaluator1@eval.com", PasswordHash = passwordHash, RoleId = 2, DepartmentId = 2 },
                new() { Id = 3, FullName = "Sarah Evaluator", Email = "evaluator2@eval.com", PasswordHash = passwordHash, RoleId = 2, DepartmentId = 3 },
                new() { Id = 4, FullName = "Alice Employee", Email = "evaluatee1@eval.com", PasswordHash = passwordHash, RoleId = 3, DepartmentId = 1 },
                new() { Id = 5, FullName = "Bob Employee", Email = "evaluatee2@eval.com", PasswordHash = passwordHash, RoleId = 3, DepartmentId = 1 },
                new() { Id = 6, FullName = "Carol Employee", Email = "evaluatee3@eval.com", PasswordHash = passwordHash, RoleId = 3, DepartmentId = 2 },
                new() { Id = 7, FullName = "David Employee", Email = "evaluatee4@eval.com", PasswordHash = passwordHash, RoleId = 3, DepartmentId = 3 },
                new() { Id = 8, FullName = "Mike Reviewer", Email = "reviewer@eval.com", PasswordHash = passwordHash, RoleId = 4, DepartmentId = 4 }
            };
            context.Users.AddRange(users);
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT Users ON");
            await context.SaveChangesAsync();
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT Users OFF");

            // Template
            var template = new EvaluationTemplate
            {
                Id = 1,
                Title = "Employee Monthly Evaluation",
                Description = "Monthly performance evaluation template for all employees",
                CreatedById = 1,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            context.EvaluationTemplates.Add(template);
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT EvaluationTemplates ON");
            await context.SaveChangesAsync();
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT EvaluationTemplates OFF");

            // Sections
            var sections = new List<EvaluationSection>
            {
                new() { Id = 1, TemplateId = 1, Title = "Technical Skills", Description = "Assess technical capabilities", OrderNo = 1 },
                new() { Id = 2, TemplateId = 1, Title = "Communication", Description = "Assess communication skills", OrderNo = 2 },
                new() { Id = 3, TemplateId = 1, Title = "Overall", Description = "Overall assessment", OrderNo = 3 }
            };
            context.EvaluationSections.AddRange(sections);
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT EvaluationSections ON");
            await context.SaveChangesAsync();
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT EvaluationSections OFF");

            // Criteria
            var criteria = new List<EvaluationCriterion>
            {
                // Technical Skills
                new() { Id = 1, SectionId = 1, Title = "Problem Solving", QuestionType = "Rating", MaxScore = 5, Weight = 2, IsRequired = true, OrderNo = 1 },
                new() { Id = 2, SectionId = 1, Title = "Code Quality", QuestionType = "Rating", MaxScore = 5, Weight = 2, IsRequired = true, OrderNo = 2 },
                new() { Id = 3, SectionId = 1, Title = "Tool Proficiency", QuestionType = "Rating", MaxScore = 5, Weight = 1, IsRequired = true, OrderNo = 3 },
                // Communication
                new() { Id = 4, SectionId = 2, Title = "Clarity of Expression", QuestionType = "Rating", MaxScore = 5, Weight = 1, IsRequired = true, OrderNo = 1 },
                new() { Id = 5, SectionId = 2, Title = "Team Collaboration", QuestionType = "Rating", MaxScore = 5, Weight = 2, IsRequired = true, OrderNo = 2 },
                new() { Id = 6, SectionId = 2, Title = "Attends Meetings", QuestionType = "YesNo", MaxScore = 5, Weight = 1, IsRequired = true, OrderNo = 3 },
                // Overall
                new() { Id = 7, SectionId = 3, Title = "General Comments", QuestionType = "Text", MaxScore = 0, Weight = 0, IsRequired = false, OrderNo = 1 },
                new() { Id = 8, SectionId = 3, Title = "Overall Rating", QuestionType = "Rating", MaxScore = 10, Weight = 3, IsRequired = true, OrderNo = 2 }
            };
            context.EvaluationCriteria.AddRange(criteria);
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT EvaluationCriteria ON");
            await context.SaveChangesAsync();
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT EvaluationCriteria OFF");

            // Assignments
            var now = DateTime.UtcNow;

            // Assignment 1: Pending
            var assignment1 = new EvaluationAssignment
            {
                Id = 1, TemplateId = 1, EvaluatorId = 2, EvaluateeId = 4, AssignedById = 1,
                Status = "Pending", DueDate = new DateTime(2026, 6, 30, 0, 0, 0, DateTimeKind.Utc),
                CreatedAt = now.AddDays(-10)
            };

            // Assignment 2: Submitted (with responses + result)
            var assignment2 = new EvaluationAssignment
            {
                Id = 2, TemplateId = 1, EvaluatorId = 2, EvaluateeId = 5, AssignedById = 1,
                Status = "Submitted", DueDate = new DateTime(2026, 6, 30, 0, 0, 0, DateTimeKind.Utc),
                SubmittedAt = now.AddDays(-2), CreatedAt = now.AddDays(-15)
            };

            // Assignment 3: Reviewed (Approved)
            var assignment3 = new EvaluationAssignment
            {
                Id = 3, TemplateId = 1, EvaluatorId = 3, EvaluateeId = 6, AssignedById = 1,
                Status = "Reviewed", DueDate = new DateTime(2026, 5, 31, 0, 0, 0, DateTimeKind.Utc),
                SubmittedAt = now.AddDays(-7), CreatedAt = now.AddDays(-20)
            };

            // Assignment 4: InProgress
            var assignment4 = new EvaluationAssignment
            {
                Id = 4, TemplateId = 1, EvaluatorId = 3, EvaluateeId = 7, AssignedById = 1,
                Status = "InProgress", DueDate = new DateTime(2026, 6, 15, 0, 0, 0, DateTimeKind.Utc),
                CreatedAt = now.AddDays(-5)
            };

            context.EvaluationAssignments.AddRange(assignment1, assignment2, assignment3, assignment4);
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT EvaluationAssignments ON");
            await context.SaveChangesAsync();
            await context.Database.ExecuteSqlRawAsync("SET IDENTITY_INSERT EvaluationAssignments OFF");

            // Responses for Assignment 2 (Submitted)
            var responses2 = new List<EvaluationResponse>
            {
                new() { AssignmentId = 2, CriterionId = 1, Score = 4, Comment = "Good problem solving skills" },
                new() { AssignmentId = 2, CriterionId = 2, Score = 4, Comment = "Clean code" },
                new() { AssignmentId = 2, CriterionId = 3, Score = 3, Comment = "Adequate tool knowledge" },
                new() { AssignmentId = 2, CriterionId = 4, Score = 5, Comment = "Very clear communicator" },
                new() { AssignmentId = 2, CriterionId = 5, Score = 4, Comment = "Works well with team" },
                new() { AssignmentId = 2, CriterionId = 6, SelectedOption = "Yes", Score = 5 },
                new() { AssignmentId = 2, CriterionId = 7, TextAnswer = "Bob is a solid performer with consistent output." },
                new() { AssignmentId = 2, CriterionId = 8, Score = 8, Comment = "Overall strong performance" }
            };
            context.EvaluationResponses.AddRange(responses2);

            // Responses for Assignment 3 (Reviewed)
            var responses3 = new List<EvaluationResponse>
            {
                new() { AssignmentId = 3, CriterionId = 1, Score = 5, Comment = "Excellent problem solver" },
                new() { AssignmentId = 3, CriterionId = 2, Score = 5, Comment = "Exceptional code quality" },
                new() { AssignmentId = 3, CriterionId = 4, Score = 4, Comment = "Clear communication" },
                new() { AssignmentId = 3, CriterionId = 5, Score = 5, Comment = "Great team player" },
                new() { AssignmentId = 3, CriterionId = 6, SelectedOption = "Yes", Score = 5 },
                new() { AssignmentId = 3, CriterionId = 7, TextAnswer = "Carol exceeds expectations in all areas." },
                new() { AssignmentId = 3, CriterionId = 8, Score = 9, Comment = "Outstanding overall" }
            };
            // Note: CriterionId = 3 is optional and not included in responses3
            context.EvaluationResponses.AddRange(responses3);
            await context.SaveChangesAsync();

            // Results
            var result2 = new EvaluationResult
            {
                AssignmentId = 2,
                TotalScore = 61,
                MaxPossibleScore = 75,
                Percentage = Math.Round((61m / 75m) * 100, 2),
                Grade = "Good"
            };

            var result3 = new EvaluationResult
            {
                AssignmentId = 3,
                TotalScore = 70,
                MaxPossibleScore = 75,
                Percentage = Math.Round((70m / 75m) * 100, 2),
                Grade = "Very Good"
            };
            context.EvaluationResults.AddRange(result2, result3);
            await context.SaveChangesAsync();

            // Review for Assignment 3
            var review3 = new EvaluationReview
            {
                AssignmentId = 3,
                ReviewerId = 8,
                Status = "Approved",
                ReviewComment = "Great evaluation, results look accurate.",
                ReviewedAt = now.AddDays(-3)
            };
            context.EvaluationReviews.Add(review3);
            await context.SaveChangesAsync();

            await transaction.CommitAsync();
        }
        catch (Exception)
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
}
