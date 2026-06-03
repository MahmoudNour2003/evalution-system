namespace EvaluationSystem.Api.DTOs.Reviews;

public class ReviewDto
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public string ReviewerName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? ReviewComment { get; set; }
    public DateTime ReviewedAt { get; set; }
}
