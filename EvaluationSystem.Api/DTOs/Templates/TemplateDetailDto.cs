namespace EvaluationSystem.Api.DTOs.Templates;

public class TemplateDetailDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
    public List<SectionDetailDto> Sections { get; set; } = [];
}

public class SectionDetailDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int OrderNo { get; set; }
    public List<CriterionDetailDto> Criteria { get; set; } = [];
}

public class CriterionDetailDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string QuestionType { get; set; } = string.Empty;
    public decimal MaxScore { get; set; }
    public decimal Weight { get; set; }
    public bool IsRequired { get; set; }
    public int OrderNo { get; set; }
}
