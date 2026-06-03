namespace EvaluationSystem.Api.DTOs.Templates;

public class CreateSectionDto
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int OrderNo { get; set; }
}
