namespace EvaluationSystem.Api.DTOs.Reviews;

public class CreateReviewDto
{
    public string Status { get; set; } = "Approved";
    public string? ReviewComment { get; set; }
}
