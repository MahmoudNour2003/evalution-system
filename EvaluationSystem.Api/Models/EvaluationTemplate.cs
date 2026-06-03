namespace EvaluationSystem.Api.Models;

public class EvaluationTemplate
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int CreatedById { get; set; }
    public User CreatedBy { get; set; } = null!;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<EvaluationSection> Sections { get; set; } = [];
}
