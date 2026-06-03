namespace EvaluationSystem.Api.DTOs.Templates;

public class CreateCriterionDto
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string QuestionType { get; set; } = "Rating";
    public decimal MaxScore { get; set; } = 5;
    public decimal Weight { get; set; } = 1;
    public bool IsRequired { get; set; } = true;
    public int OrderNo { get; set; }
}

public class UpdateCriterionDto
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string QuestionType { get; set; } = "Rating";
    public decimal MaxScore { get; set; } = 5;
    public decimal Weight { get; set; } = 1;
    public bool IsRequired { get; set; } = true;
    public int OrderNo { get; set; }
}
