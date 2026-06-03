using Microsoft.EntityFrameworkCore;
using EvaluationSystem.Api.Models;

namespace EvaluationSystem.Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<User> Users => Set<User>();
    public DbSet<EvaluationTemplate> EvaluationTemplates => Set<EvaluationTemplate>();
    public DbSet<EvaluationSection> EvaluationSections => Set<EvaluationSection>();
    public DbSet<EvaluationCriterion> EvaluationCriteria => Set<EvaluationCriterion>();
    public DbSet<EvaluationAssignment> EvaluationAssignments => Set<EvaluationAssignment>();
    public DbSet<EvaluationResponse> EvaluationResponses => Set<EvaluationResponse>();
    public DbSet<EvaluationResult> EvaluationResults => Set<EvaluationResult>();
    public DbSet<EvaluationReview> EvaluationReviews => Set<EvaluationReview>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Prevent cascade delete cycles
        modelBuilder.Entity<EvaluationAssignment>()
            .HasOne(a => a.Evaluator).WithMany().HasForeignKey(a => a.EvaluatorId).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<EvaluationAssignment>()
            .HasOne(a => a.Evaluatee).WithMany().HasForeignKey(a => a.EvaluateeId).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<EvaluationAssignment>()
            .HasOne(a => a.AssignedBy).WithMany().HasForeignKey(a => a.AssignedById).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<EvaluationTemplate>()
            .HasOne(t => t.CreatedBy).WithMany().HasForeignKey(t => t.CreatedById).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<EvaluationReview>()
            .HasOne(r => r.Reviewer).WithMany().HasForeignKey(r => r.ReviewerId).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<EvaluationResponse>()
            .HasOne(r => r.Criterion).WithMany().HasForeignKey(r => r.CriterionId).OnDelete(DeleteBehavior.Restrict);

        // Decimal precision
        modelBuilder.Entity<EvaluationCriterion>().Property(c => c.MaxScore).HasPrecision(10, 2);
        modelBuilder.Entity<EvaluationCriterion>().Property(c => c.Weight).HasPrecision(10, 2);
        modelBuilder.Entity<EvaluationResponse>().Property(r => r.Score).HasPrecision(10, 2);
        modelBuilder.Entity<EvaluationResult>().Property(r => r.TotalScore).HasPrecision(10, 2);
        modelBuilder.Entity<EvaluationResult>().Property(r => r.MaxPossibleScore).HasPrecision(10, 2);
        modelBuilder.Entity<EvaluationResult>().Property(r => r.Percentage).HasPrecision(10, 2);
    }
}
