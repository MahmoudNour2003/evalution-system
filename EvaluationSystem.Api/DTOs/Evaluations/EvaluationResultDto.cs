namespace EvaluationSystem.Api.DTOs.Evaluations;

public class EvaluationResultDto
{
    public int AssignmentId { get; set; }
    public decimal TotalScore { get; set; }
    public decimal MaxPossibleScore { get; set; }
    public decimal Percentage { get; set; }
    public string Grade { get; set; } = string.Empty;
    public string EvaluateeName { get; set; } = string.Empty;
    public string TemplateName { get; set; } = string.Empty;
}
