namespace EvaluationSystem.Api.DTOs.Evaluations;

public class EvaluationResponseDto
{
    public int CriterionId { get; set; }
    public string CriterionTitle { get; set; } = string.Empty;
    public string QuestionType { get; set; } = string.Empty;
    public decimal? Score { get; set; }
    public string? TextAnswer { get; set; }
    public string? SelectedOption { get; set; }
    public string? Comment { get; set; }
}
