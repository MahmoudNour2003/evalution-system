namespace EvaluationSystem.Api.Models;

public class EvaluationSection
{
    public int Id { get; set; }
    public int TemplateId { get; set; }
    public EvaluationTemplate Template { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int OrderNo { get; set; }
    public ICollection<EvaluationCriterion> Criteria { get; set; } = [];
}
