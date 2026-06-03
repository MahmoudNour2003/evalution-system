namespace EvaluationSystem.Api.DTOs.Templates;

public class TemplateListDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
    public int SectionCount { get; set; }
    public int CriteriaCount { get; set; }
}
