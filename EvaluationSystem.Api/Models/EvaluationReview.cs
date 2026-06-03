namespace EvaluationSystem.Api.Models;

public class EvaluationReview
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public EvaluationAssignment Assignment { get; set; } = null!;
    public int ReviewerId { get; set; }
    public User Reviewer { get; set; } = null!;
    public string Status { get; set; } = "Approved"; // Approved, Rejected, NeedsChanges
    public string? ReviewComment { get; set; }
    public DateTime ReviewedAt { get; set; } = DateTime.UtcNow;
}
