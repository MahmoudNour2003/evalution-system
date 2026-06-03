namespace EvaluationSystem.Api.Models;

public class EvaluationResult
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public EvaluationAssignment Assignment { get; set; } = null!;
    public decimal TotalScore { get; set; }
    public decimal MaxPossibleScore { get; set; }
    public decimal Percentage { get; set; }
    public string Grade { get; set; } = string.Empty;
}
