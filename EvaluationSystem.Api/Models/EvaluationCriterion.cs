namespace EvaluationSystem.Api.Models;

public class EvaluationCriterion
{
    public int Id { get; set; }
    public int SectionId { get; set; }
    public EvaluationSection Section { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string QuestionType { get; set; } = "Rating"; // Rating, YesNo, Text
    public decimal MaxScore { get; set; } = 5;
    public decimal Weight { get; set; } = 1;
    public bool IsRequired { get; set; } = true;
    public int OrderNo { get; set; }
}
