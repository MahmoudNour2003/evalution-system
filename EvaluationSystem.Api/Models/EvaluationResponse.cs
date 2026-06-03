namespace EvaluationSystem.Api.Models;

public class EvaluationResponse
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public EvaluationAssignment Assignment { get; set; } = null!;
    public int CriterionId { get; set; }
    public EvaluationCriterion Criterion { get; set; } = null!;
    public decimal? Score { get; set; }
    public string? TextAnswer { get; set; }
    public string? SelectedOption { get; set; }
    public string? Comment { get; set; }
}
